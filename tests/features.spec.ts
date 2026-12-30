import { expect, test } from '@playwright/test';
import { works } from '../src/data/profile';

test.beforeEach(({ page }) => page.goto('./'));

test('all six bugs can be caught, then released again', async ({ page }) => {
  await page.getByRole('button', { name: 'Pause motion' }).click();
  for (let left = 6; left > 0; left--) {
    await expect(page.locator('.bug:not(.caught)')).toHaveCount(left);
    await page.locator('.bug:not(.caught)').first().click();
  }
  await expect(page.locator('#ticket')).toHaveText('All fixed. Ready to release!');
  await page.getByRole('button', { name: 'Release them again' }).click();
  await expect(page.locator('.bug:not(.caught)')).toHaveCount(6);
});

test('choosing a testing skill shows its run', async ({ page }) => {
  await page.locator('#ai').scrollIntoViewIfNeeded();
  const pick = page.getByRole('button', { name: /API route audit/ });
  await expect(async () => {
    await pick.click();
    await expect(page.locator('.run h3')).toHaveText('Audit the API for every role', { timeout: 500 });
  }).toPass();
  await expect(pick).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.run li')).toHaveCount(5);
});

test('AI QA Studio screens switch', async ({ page }) => {
  await page.locator('.studio').scrollIntoViewIfNeeded();
  await expect(async () => {
    await page.getByRole('button', { name: 'Traceability' }).click();
    await expect(page.locator('figcaption')).toContainText('Traceability from each requirement', { timeout: 500 });
  }).toPass();
  const image = page.locator('.screen img');
  await expect(image).toHaveAttribute('src', /studio-traceability/);
  await expect.poll(() => image.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth)).toBeGreaterThan(0);
});

test('choosing a piece of work lights up exactly the skills it used', async ({ page }) => {
  await page.locator('.skills').scrollIntoViewIfNeeded();
  for (const [work, used] of Object.entries(works)) {
    const pick = page.locator('#skills').getByRole('button', { name: work });
    await expect(async () => {
      await pick.click();
      await expect(pick).toHaveAttribute('aria-pressed', 'true', { timeout: 500 });
    }).toPass();
    const lit = await page.locator('.skills .lit').allTextContents();
    expect(lit.sort()).toEqual([...used].sort());
  }
});

test('the theme choice survives a reload', async ({ page }) => {
  await page.getByRole('button', { name: 'Use light theme' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('every menu link leads to a section, also from the small-screen menu', async ({ page }) => {
  const menu = page.getByRole('button', { name: 'Menu' });
  if (await menu.isVisible()) await menu.click();
  for (const link of await page.locator('#nav a').all()) {
    await expect(link).toBeVisible();
    await expect(page.locator((await link.getAttribute('href'))!)).toHaveCount(1);
  }
  await page.locator('#nav a', { hasText: 'Contact' }).click();
  await expect(page.locator('#contact')).toBeInViewport();
});

test('the CV downloads as a PDF', async ({ page, request }) => {
  const href = await page.getByRole('link', { name: 'Download CV' }).getAttribute('href');
  const reply = await request.get(new URL(href!, page.url()).href);
  expect(reply.status()).toBe(200);
  expect((await reply.body()).subarray(0, 5).toString()).toBe('%PDF-');
});
