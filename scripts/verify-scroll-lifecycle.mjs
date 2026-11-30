// Run against `npm run dev`: PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node scripts/verify-scroll-lifecycle.mjs
// Omit PLAYWRIGHT_MODULE when playwright is installed locally.
import assert from 'node:assert/strict';
import { utimes } from 'node:fs/promises';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];
try {
  const page = await browser.newPage();
  page.on('pageerror', error => errors.push(error.stack));
  const base = process.env.TEST_BASE_URL || 'http://localhost:3001';
  await page.goto(base);
  const settle = async () => {
    await page.waitForTimeout(1200);
    assert.deepEqual(errors, [], 'No runtime errors during GSAP lifecycle');
    assert.equal(await page.locator('main:visible').count(), 1);
  };
  await settle();
  for (let i = 0; i < 3; i++) {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(700);
    await page.reload();
    await settle();
    // Client navigation exercises unmount/cleanup, unlike page.goto().
    await page.locator('a[href="/blog"]').first().evaluate(link => link.click());
    await page.waitForURL('**/blog');
    await settle();
    await page.goBack();
    await page.waitForURL(base + '/');
    await settle();
  }
  for (const reducedMotion of ['reduce', 'no-preference', 'reduce', 'no-preference']) {
    await page.emulateMedia({ reducedMotion });
    await settle();
  }
  // Trigger Fast Refresh without modifying source contents.
  const now = new Date();
  await utimes(new URL('../app/_site/tea-paths.tsx', import.meta.url), now, now);
  await page.waitForTimeout(2500);
  await settle();
  console.log('PASS: scrolled reloads, client navigation, reduced-motion changes, Fast Refresh; no runtime errors.');
} finally {
  await browser.close();
}
