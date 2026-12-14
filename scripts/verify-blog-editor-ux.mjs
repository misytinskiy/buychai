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

 const title = page.getByLabel('Заголовок статьи');
 await title.focus();
 assert.equal(await title.evaluate(el => getComputedStyle(el).outlineStyle), 'none');
 const add = page.getByRole('button', { name: '＋ Добавить блок в конце', exact: true });
 const menu = page.locator('.story-insert-menu');
 const original = await content.innerHTML();
 await add.click(); await menu.waitFor();
 const delta = await menu.evaluate(el => el.getBoundingClientRect().top + window.scrollY);
 await page.evaluate(() => window.scrollBy(0, 100));
 assert.ok(Math.abs(await menu.evaluate(el => el.getBoundingClientRect().top + window.scrollY) - delta) < 2);
 await title.click(); assert.equal(await menu.count(), 0);
 assert.equal(await content.innerHTML(), original);
 await add.click(); await page.keyboard.press('Escape'); assert.equal(await menu.count(), 0);
 await content.locator('p').first().click();
 await page.keyboard.press('Alt+Enter');
 assert.equal(await page.getByRole('button', { name: '↑ Выше', exact: true }).isDisabled(), true);
 await page.getByRole('button', { name: 'Дублировать', exact: true }).click();
 assert.equal(await content.locator('p').filter({ hasText: 'Первый абзац новой статьи.' }).count(), 2);
 assert.equal(await page.locator('.story-block-menu').count(), 0);
 await content.locator('p').first().hover();
 const handle = page.getByRole('button', { name: 'Перетащить блок или открыть меню', exact: true });
 await handle.waitFor({ state: 'visible' });
 await handle.click();
 await page.locator('.story-block-menu').waitFor();
 assert.equal(await handle.isVisible(), false);
 await page.getByRole('button', { name: '↓ Ниже', exact: true }).click();
 assert.equal(await page.locator('.story-block-menu').count(), 0);
 assert.equal(await handle.isVisible(), false);
 await content.locator('p').first().hover();
 await page.getByRole('button', { name: 'Добавить блок после этого', exact: true }).click();
 await menu.waitFor();
 assert.equal(await handle.isVisible(), false);
 await page.getByRole('button', { name: /H2.*Заголовок/ }).click();
 await page.keyboard.type('Новый заголовок');
 assert.equal(await content.locator('h2').textContent(), 'Новый заголовок');
 await page.getByRole('button', { name: '＋ Добавить блок в конце', exact: true }).click();
 await page.getByRole('button', { name: /Две колонки/ }).click();
 await content.locator('[data-story-column]').first().click();
 await page.keyboard.type('/');
 await menu.waitFor();
 await page.keyboard.press('Escape');
 assert.equal(await menu.count(), 0);


 await page.getByRole('button', { name: '＋ Добавить блок в конце', exact: true }).click();
 await page.getByRole('button', { name: /Фото \/ галерея/ }).click();
 await content.locator('.story-gallery-toolbar input[type=file]').setInputFiles(['public/blog/matcha.jpg', 'public/blog/puer.jpg']);
 await page.waitForFunction(() => document.querySelectorAll('.story-gallery-grid img').length === 2);
 await content.getByRole('button', { name: '2 фото в ряд', exact: true }).click();
 const photos = content.locator('.story-gallery-grid figure');
 const firstPhoto = await photos.first().locator('img').getAttribute('src');
 await photos.first().getByRole('button', { name: 'Перетащить фото 1', exact: true }).dragTo(photos.nth(1));
 assert.equal(await photos.nth(1).locator('img').getAttribute('src'), firstPhoto);
 for (let i = 0; i < 2; i++) {
  await photos.nth(i).locator('summary').click();
  await photos.nth(i).getByLabel('Описание для доступности').fill('Чай');
 }
 await title.click();
 await page.getByRole('button', { name: 'Настройки', exact: true }).click();
 assert.equal(await page.locator('#story-slug').inputValue(), 'proverka-gibkoy-stati');
 await page.locator('#story-slug').fill(testSlug);
 await page.getByRole('button', { name: 'Закрыть настройки' }).click();
 await title.fill('Новый заголовок для проверки');
 await page.getByRole('button', { name: 'Опубликовать ↗' }).click();
 await page.getByRole('region', { name: 'Проверка перед публикацией' }).waitFor();
 assert.equal(await page.getByRole('button', { name: 'Опубликовать статью', exact: true }).isDisabled(), true);
 const chooserPromise = page.waitForEvent('filechooser');
 await page.getByRole('button', { name: /Добавить обложку/ }).click();
 const chooser = await chooserPromise;
 await chooser.setFiles('public/blog/matcha.jpg');
 await page.locator('#story-alt').waitFor();
 await page.locator('#story-alt').fill('Чаша матча');
 await page.waitForFunction(() => !document.body.textContent.includes('Загрузка фото…'));
 await page.getByRole('button', { name: 'Предпросмотр', exact: true }).click();
 const preview = page.frameLocator('iframe[title="Предпросмотр статьи"]');
 await preview.getByRole('heading', { name: 'Новый заголовок для проверки' }).waitFor();
 await page.getByRole('button', { name: 'Телефон', exact: true }).click();
 assert.equal(await page.locator('iframe').evaluate(el => el.contentWindow.innerWidth), 390);
 assert.equal(await preview.locator('body').evaluate(el => el.scrollWidth <= 390), true);
 await page.getByRole('button', { name: 'Карточка /blog', exact: true }).click();
 await preview.getByRole('heading', { name: 'Новый заголовок для проверки' }).waitFor();
 await page.getByRole('button', { name: 'Блок на главной', exact: true }).click();
 await preview.getByRole('heading', { name: 'Новый заголовок для проверки' }).waitFor();
 await page.getByRole('button', { name: 'Редактор', exact: true }).click();
 
 await page.route('**/staff/blog/*', async route => {
  if (route.request().method() === 'POST') await new Promise(resolve => setTimeout(resolve, 1200));
  await route.continue();
 });
 await title.fill('Новый заголовок для проверки публикации');
 await page.getByRole('button', { name: 'Сохранить сейчас', exact: true }).click();
 await page.getByRole('button', { name: 'Опубликовать статью', exact: true }).click();

 await page.getByRole('button', { name: 'Обновить публикацию ↗' }).waitFor();
 assert.equal((await admin.from('blog_posts').select('slug').eq('id', draftId).single()).data.slug, testSlug);
 const eyebrow = page.locator('main > div').first();
 assert.ok(!(await eyebrow.textContent()).includes('НЕОПУБЛИКОВАННЫЕ'));
 await title.fill('Изменения после публикации');
 await page.waitForFunction(() => document.body.textContent.includes('ЕСТЬ НЕОПУБЛИКОВАННЫЕ ИЗМЕНЕНИЯ'));
 await page.screenshot({ path: '/tmp/buychai-editor-ux.png', fullPage: true });
 assert.equal(errors.length, 0, errors.join('\n'));
 console.log('Editor UX: focus, anchored menu on scroll, outside click, Escape, duplicate, move, handles, insert, columns — passed');
} catch (error) {
 await testPage?.screenshot({ path: '/tmp/buychai-editor-ux-failure.png', fullPage: true });
 throw error;
} finally {
 await browser?.close();
 if (draftId) { await admin.from('blog_drafts').delete().eq('id', draftId); await admin.from('blog_posts').delete().eq('id', draftId); }
 if (userId) { const files = await admin.storage.from('blog-images').list(userId); if (files.data?.length) await admin.storage.from('blog-images').remove(files.data.map(f => `${userId}/${f.name}`)); }
 if (userId) await admin.auth.admin.deleteUser(userId);
}
