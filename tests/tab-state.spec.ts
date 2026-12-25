import { test, expect, type Page } from '@playwright/test';
import { assertTabContract } from './contract';
const A = 'http://127.0.0.1:' + (process.env.PORT_A || 41791);
const B = 'http://127.0.0.1:' + (process.env.PORT_B || 41792);
const url = (origin: string, tab: string) => origin + '/?tab=' + tab;
const set = (page: Page, marker: 'alpha' | 'beta') =>
  page.getByRole('button', { name: 'Set ' + marker }).click();

test('two independently opened tabs on the same origin have separate sessionStorage', async ({ context }) => {
  const first = await context.newPage();
  const second = await context.newPage();
  await first.goto(url(A, 'first'));
  await set(first, 'alpha');
  await second.goto(url(A, 'second'));
  await assertTabContract(second, { origin: A, label: 'second', marker: null });
  await set(second, 'beta');
  await assertTabContract(first, { origin: A, label: 'first', marker: 'alpha' });
  await assertTabContract(second, { origin: A, label: 'second', marker: 'beta' });
});

test('reload preserves the marker within the same tab and clear only affects that tab', async ({ context }) => {
  const first = await context.newPage();
  const second = await context.newPage();
  await first.goto(url(A, 'first'));
  await second.goto(url(A, 'second'));
  await set(first, 'alpha');
  await set(second, 'beta');
  await first.reload();
  await expect(first.getByTestId('marker')).toHaveText('alpha');
  await first.getByRole('button', { name: 'Clear marker' }).click();
  await expect(first.getByTestId('marker')).toHaveText('(empty)');
  await assertTabContract(second, { origin: A, label: 'second', marker: 'beta' });
});

test('same tab navigating across two origins has separate state namespaces', async ({ page }) => {
  await page.goto(url(A, 'first'));
  await set(page, 'alpha');
  await page.getByRole('link', { name: 'Switch this tab to peer origin' }).click();
  await assertTabContract(page, { origin: B, label: 'first', marker: null });
  await set(page, 'beta');
  await page.getByRole('link', { name: 'Switch this tab to peer origin' }).click();
  await assertTabContract(page, { origin: A, label: 'first', marker: 'alpha' });
  await page.getByRole('link', { name: 'Switch this tab to peer origin' }).click();
  await assertTabContract(page, { origin: B, label: 'first', marker: 'beta' });
});

test('wrong-tab negative control fails even when both tabs share the same marker', async ({ context }) => {
  const first = await context.newPage();
  const wrong = await context.newPage();
  await first.goto(url(A, 'first'));
  await wrong.goto(url(A, 'wrong'));
  await set(first, 'alpha');
  await set(wrong, 'alpha');
  const expected = { origin: A, label: 'first', marker: 'alpha' as const };
  await assertTabContract(first, expected);
  await expect(assertTabContract(wrong, expected)).rejects.toThrow('Tab contract mismatch: label');
  await wrong.goto(url(B, 'first'));
  await set(wrong, 'alpha');
  await expect(assertTabContract(wrong, expected)).rejects.toThrow('Tab contract mismatch: origin');
});

test('Playwright storageState does not restore sessionStorage into a fresh context', async ({ browser }) => {
  const saved = await browser.newContext();
  try {
    const source = await saved.newPage();
    await source.goto(url(A, 'source'));
    await set(source, 'alpha');
    const storageState = await saved.storageState();
    const restored = await browser.newContext({ storageState });
    try {
      const target = await restored.newPage();
      await target.goto(url(A, 'restored'));
      await assertTabContract(target, { origin: A, label: 'restored', marker: null });
      await assertTabContract(source, { origin: A, label: 'source', marker: 'alpha' });
    } finally { await restored.close(); }
  } finally { await saved.close(); }
});

test('demo opener-free link starts a new independent tab', async ({ context, page }) => {
  await page.goto(url(A, 'primary'));
  await set(page, 'alpha');
  const [next] = await Promise.all([
    context.waitForEvent('page'),
    page.getByRole('link', { name: 'Open same-origin tab' }).click()
  ]);
  await next.waitForURL(url(A, 'secondary'));
  await assertTabContract(next, { origin: A, label: 'secondary', marker: null });
  await expect(next.evaluate(() => window.opener)).resolves.toBeNull();
});

for (const width of [1440, 390, 320]) {
  test('demo renders without horizontal overflow at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const external: string[] = [];
    const errors: string[] = [];
    page.on('request', r => { if (!r.url().startsWith(A + '/')) external.push(r.url()); });
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(url(A, 'primary'));
    await expect(page.getByRole('heading', { name: 'Tab State Contract' })).toBeVisible();
    await set(page, 'beta');
    await expect(page.getByTestId('marker')).toHaveText('beta');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(external).toEqual([]);
    expect(errors).toEqual([]);
  });
}
