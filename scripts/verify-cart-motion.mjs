// TEST_BASE_URL=http://localhost:3001 PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node scripts/verify-cart-motion.mjs
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(process.env.TEST_BASE_URL || 'http://localhost:3001');
  const trigger = page.locator('a[aria-haspopup="dialog"]').first();
  const dialog = page.locator('dialog[aria-labelledby="cart-title"]');
  const panel = dialog.locator('section').first();
  const position = () => panel.evaluate(element => ({
    x: element.getBoundingClientRect().x,
    scroll: element.closest('dialog').scrollLeft,
  }));
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (let cycle = 0; cycle < 3; cycle++) {
      await trigger.click();
      const start = await position();
      await page.waitForTimeout(220);
      const middle = await position();
      await page.waitForTimeout(600);
      const end = await position();
      assert.equal(start.scroll, 0);
      assert.equal(middle.scroll, 0);
      assert.ok(start.x > middle.x + 20 && middle.x > end.x + 20, JSON.stringify({ width, cycle, start, middle, end }));
      await dialog.getByRole('button', { name: 'Закрыть корзину' }).click();
      await page.waitForTimeout(180);
      assert.ok((await position()).x > end.x + 20, 'Panel visibly moves right when closing');
      await page.waitForTimeout(350);
      assert.equal(await dialog.isVisible(), false);
      console.log(`PASS ${width}px, cycle ${cycle + 1}: ${Math.round(start.x)} → ${Math.round(middle.x)} → ${Math.round(end.x)}`);
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
