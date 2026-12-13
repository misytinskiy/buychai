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
let testPage;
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
 await page.getByLabel('Или ссылка на изображение').fill('/blog/matcha.jpg');
 await page.getByLabel('Описание обложки').fill('Чаша матча');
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
 await content.locator('.story-gallery-toolbar select').first().selectOption('2');
 for (let i = 0; i < 2; i++) { const figure = content.locator('.story-gallery-grid figure').nth(i); await figure.locator('summary').click(); await figure.getByLabel('Описание для доступности').fill(`Тестовое фото ${i + 1}`); }
 await page.waitForFunction(() => document.body.textContent.includes('Черновик сохранён'));
 await page.screenshot({ path: '/tmp/buychai-editor-desktop.png', fullPage: true });
 const record = await admin.from('blog_drafts').select('data').eq('id', draftId).single();
 const visit = n => { if (n.type === 'gallery') uploaded.push(...n.attrs.images.map(im => im.src.split('/blog-images/')[1])); n.content?.forEach(visit); }; visit(record.data.data.document);
 await page.getByRole('button', { name: 'Предпросмотр', exact: true }).click();
 assert.ok(await page.getByText('Текст в первой колонке', { exact: true }).isVisible());
 await page.getByRole('button', { name: 'Опубликовать ↗', exact: true }).click();
 await page.waitForFunction(() => document.body.textContent.includes('Обновить публикацию'));
 const live = await context.newPage(); await live.goto(`${base}/blog/${testSlug}`); assert.ok(await live.getByRole('heading', { name: 'Проверка гибкой статьи' }).isVisible());
 await live.setViewportSize({ width: 390, height: 844 }); await live.screenshot({ path: '/tmp/buychai-article-mobile.png', fullPage: true });
 assert.ok(await live.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
 // Editing a published story must not change its public title.
 await page.getByRole('button', { name: 'Редактор', exact: true }).click();
 await page.getByLabel('Заголовок статьи').fill('Рабочая версия заголовка');
 await page.waitForFunction(() => document.body.textContent.includes('Черновик сохранён'));
 assert.equal((await admin.from('blog_posts').select('title').eq('id', draftId).single()).data.title, 'Проверка гибкой статьи');
 await page.reload(); assert.equal(await page.getByLabel('Заголовок статьи').inputValue(), 'Рабочая версия заголовка');
 assert.equal(errors.length, 0, errors.join('\n'));
 console.log('Browser: editing, slash menu, columns, multi-upload, autosave, preview, publish, mobile, draft isolation, reload — passed');
} catch (error) { await testPage?.screenshot({ path: '/tmp/buychai-editor-failure.png', fullPage: true }); console.error(await testPage?.locator('body').innerText()); throw error; } finally {
 await browser?.close();
 if (draftId) { await admin.from('blog_drafts').delete().eq('id', draftId); await admin.from('blog_posts').delete().eq('id', draftId); }
 if (userId) { const files = await admin.storage.from('blog-images').list(userId); if (files.data?.length) await admin.storage.from('blog-images').remove(files.data.map(f => `${userId}/${f.name}`)); }
 if (uploaded.length) await admin.storage.from('blog-images').remove(uploaded);
 if (userId) await admin.auth.admin.deleteUser(userId);
}
