import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('loads without errors or sideways scrolling', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', e => problems.push(e.message));
  page.on('response', r => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`); });

  await page.goto('./', { waitUntil: 'networkidle' });
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

  expect(problems).toEqual([]);
  expect(extra).toBe(0);
});

// An old cached stylesheet once broke the live page. A new name for every change prevents it.
test('styles and scripts get a new name when they change', async ({ page }) => {
  await page.goto('./');
  const files = await page.locator('link[rel=stylesheet], script[src]').evaluateAll(all =>
    all.map(el => el.getAttribute('href') ?? el.getAttribute('src')));

  expect(files.length).toBeGreaterThan(0);
  for (const file of files) expect(file).toMatch(/\/_astro\/.+\.[\w-]{8,}\.(css|js)$/);
});

for (const theme of ['dark', 'light']) {
  test(`is accessible in the ${theme} theme`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(t => localStorage.setItem('theme', t), theme);
    await page.goto('./', { waitUntil: 'networkidle' });

    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
}
