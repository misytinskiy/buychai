// Run against an isolated local production server. All test rows/files are removed in finally.
import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
process.loadEnvFile('.env.local');
const base = process.env.TEST_BASE || 'http://localhost:3105';
const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
const testSlug = `editor-check-${crypto.randomUUID()}`;
const userEmail = `${testSlug}@example.invalid`, password = `Aa9!${crypto.randomUUID()}`;
let userId, draftId, browser;
const uploaded = [];
let testPage, livePage;
try {
 const created = await admin.auth.admin.createUser({ email: userEmail, password, email_confirm: true });
 assert.equal(created.error, null); userId = created.data.user.id;
 assert.equal((await admin.from('staff_members').insert({ user_id: userId })).error, null);
 const jar = new Map();
 const client = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, { cookies: { getAll: () => [...jar].map(([name, value]) => ({ name, value })), setAll: values => values.forEach(v => jar.set(v.name, v.value)) } });
 assert.equal((await client.auth.signInWithPassword({ email: userEmail, password })).error, null);
 browser = await chromium.launch({ headless: true, channel: 'chrome' });
 const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
 await context.addCookies([...jar].map(([name, value]) => ({ name, value, url: base })));
 const page = await context.newPage(); testPage = page;
 const errors = []; page.on('pageerror', e => errors.push(e.message));
 await page.goto(`${base}/staff/blog/new`);
 await page.waitForURL(/\/staff\/blog\/[0-9a-f-]{36}/);
 draftId = new URL(page.url()).pathname.split('/').pop();
 await page.getByLabel('Заголовок статьи').fill('Проверка гибкой статьи');
 await page.getByLabel('Короткий анонс').fill('Проверяем новый редактор, фотографии и публикацию.');
 const content = page.locator('.story-editor-document');
 await content.waitFor(); await content.click(); await page.keyboard.type('Первый абзац новой статьи.');
 await page.getByRole('button', { name: 'Настройки', exact: true }).click();
 await page.getByLabel('Адрес /blog/…').fill(testSlug);
 await page.getByText('Обложка по ссылке', { exact: true }).click();
 await page.getByLabel('Ссылка на изображение', { exact: true }).fill('/blog/matcha.jpg');
 await page.locator('#story-alt').fill('Чаша матча');
 await page.getByRole('button', { name: 'Закрыть настройки' }).click();
 await page.waitForURL(/\/staff\/blog\/[0-9a-f-]{36}/);
 draftId = new URL(page.url()).pathname.split('/').pop();
 await page.waitForFunction(() => document.body.textContent.includes('Черновик сохранён'));
 const before = await admin.from('blog_posts').select('id').eq('id', draftId); assert.equal(before.data.length, 0);
 // Slash command and rich-text history.
 await content.click(); await page.keyboard.press('ControlOrMeta+End'); await page.keyboard.press('Enter'); await page.keyboard.type('/');
 await page.getByRole('button', { name: /H2.*Заголовок/ }).click();
 await page.keyboard.type('Второй раздел');
 assert.equal(await content.locator('h2').textContent(), 'Второй раздел');
 await page.getByRole('button', { name: '＋ Добавить блок в конце', exact: true }).click();
 await page.getByRole('button', { name: /Две колонки/ }).click();
 await content.locator('[data-story-column]').first().click(); await page.keyboard.type('Текст в первой колонке');
 assert.equal(await content.locator('[data-story-column]').count(), 2);
 // Place a gallery in the second column, then upload two files in one operation.
 await content.locator('[data-story-column]').nth(1).click(); await page.keyboard.type('/');
 await page.getByRole('button', { name: /Фото \/ галерея/ }).click();
 await content.locator('.story-gallery-toolbar input[type=file]').setInputFiles(['public/blog/matcha.jpg', 'public/blog/puer.jpg']);
 await page.waitForFunction(() => document.querySelectorAll('.story-gallery-grid img').length === 2);
 await content.getByRole('button', { name: '2 фото в ряд', exact: true }).click();
 for (let i = 0; i < 2; i++) { const figure = content.locator('.story-gallery-grid figure').nth(i); await figure.locator('summary').click(); await figure.getByLabel('Описание для доступности').fill(`Тестовое фото ${i + 1}`); }
 await page.waitForFunction(() => document.body.textContent.includes('Черновик сохранён'));
 await page.screenshot({ path: '/tmp/buychai-editor-desktop.png', fullPage: true });
 const record = await admin.from('blog_drafts').select('data').eq('id', draftId).single();
 const visit = n => { if (n.type === 'gallery') uploaded.push(...n.attrs.images.map(im => im.src.split('/blog-images/')[1])); n.content?.forEach(visit); }; visit(record.data.data.document);
 // Keyboard-accessible block actions and undo share the document history.
 await content.locator('p').filter({ hasText: 'Первый абзац новой статьи.' }).first().click();
 await page.keyboard.press('Alt+Enter');
 await page.getByRole('button', { name: 'Дублировать', exact: true }).click();
 assert.equal(await content.locator('p').filter({ hasText: 'Первый абзац новой статьи.' }).count(), 2);
 await page.getByRole('button', { name: 'Отменить действие', exact: true }).click();
 assert.equal(await content.locator('p').filter({ hasText: 'Первый абзац новой статьи.' }).count(), 1);
 await page.getByRole('button', { name: 'Предпросмотр', exact: true }).click();
 await page.frameLocator('iframe').getByText('Текст в первой колонке', { exact: true }).waitFor();
 await page.getByRole('button', { name: 'Опубликовать ↗', exact: true }).click();
 await page.getByRole('button', { name: 'Опубликовать статью', exact: true }).click();
 await page.waitForFunction(() => document.body.textContent.includes('Обновить публикацию'));
 const live = await context.newPage(); livePage = live; await live.goto(`${base}/blog/${testSlug}`); await live.getByRole('heading', { name: 'Проверка гибкой статьи' }).waitFor();
 await live.setViewportSize({ width: 390, height: 844 }); await live.screenshot({ path: '/tmp/buychai-article-mobile.png', fullPage: true });
 assert.ok(await live.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
 // Editing a published story must not change its public title.
 await page.getByRole('button', { name: 'Редактор', exact: true }).click();
 await page.getByLabel('Заголовок статьи').fill('Рабочая версия заголовка');
 await page.waitForFunction(() => document.body.textContent.includes('Черновик сохранён'));
 assert.equal((await admin.from('blog_posts').select('title').eq('id', draftId).single()).data.title, 'Проверка гибкой статьи');
 await page.reload(); assert.equal(await page.getByLabel('Заголовок статьи').inputValue(), 'Рабочая версия заголовка');
 // Restore a newer local working copy without silently replacing the server draft.
 const latestDraft = (await admin.from('blog_drafts').select('*').eq('id', draftId).single()).data;
 await page.evaluate(({ userId, draftId, latestDraft }) => localStorage.setItem(`buychai:story:${userId}:${draftId}`, JSON.stringify({ id: draftId, data: { ...latestDraft.data, title: 'Восстановленная версия' }, revision: latestDraft.revision, updated: Date.now() + 1000 })), { userId, draftId, latestDraft });
 await page.reload(); await page.getByRole('button', { name: 'Восстановить', exact: true }).click();
 assert.equal(await page.getByLabel('Заголовок статьи').inputValue(), 'Восстановленная версия');
 await page.waitForFunction(() => document.body.textContent.includes('Черновик сохранён'));
 const second = await context.newPage(); await second.goto(page.url());
 await second.getByLabel('Заголовок статьи').waitFor();
 await page.getByLabel('Заголовок статьи').fill('Самая свежая версия');
 await page.waitForFunction(() => document.body.textContent.includes('Черновик сохранён'));
 await second.getByLabel('Заголовок статьи').fill('Устаревшая вкладка');
 await second.getByText('Черновик изменён в другой вкладке.', { exact: false }).waitFor();
 assert.equal((await admin.from('blog_drafts').select('data').eq('id', draftId).single()).data.data.title, 'Самая свежая версия');
 assert.equal(errors.length, 0, errors.join('\n'));
 console.log('Browser: editing, slash menu, columns, multi-upload, autosave, preview, publish, mobile, draft isolation, reload — passed');
} catch (error) { await testPage?.screenshot({ path: '/tmp/buychai-editor-failure.png', fullPage: true }); console.error(await testPage?.locator('body').innerText()); if (livePage) console.error('PUBLIC:', await livePage.locator('body').innerText()); throw error; } finally {
 await browser?.close();
 if (draftId) { await admin.from('blog_drafts').delete().eq('id', draftId); await admin.from('blog_posts').delete().eq('id', draftId); }
 if (userId) { const files = await admin.storage.from('blog-images').list(userId); if (files.data?.length) await admin.storage.from('blog-images').remove(files.data.map(f => `${userId}/${f.name}`)); }
 if (uploaded.length) await admin.storage.from('blog-images').remove(uploaded);
 if (userId) await admin.auth.admin.deleteUser(userId);
}
