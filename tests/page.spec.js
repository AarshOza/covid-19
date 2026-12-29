import { test, expect } from '@playwright/test';

const data = {
  week: '2026-12-13',
  totals: { cases: 1234567, deaths: 7654, newCases: 4321, newDeaths: 12, reporting: 1 },
  weeks: [{ date: '2026-12-06', cases: 3000, deaths: 9 }, { date: '2026-12-13', cases: 4321, deaths: 12 }],
  countries: [
    { code: 'BR', name: 'Brazil', cases: 500, deaths: 5, newCases: null, newDeaths: null },
    { code: 'IN', name: 'India', cases: 9000, deaths: 90, newCases: 20, newDeaths: 0 },
  ],
};

const serve = (page, response) => page.route('**/api/stats', (route) => route.fulfill(response));

for (const width of [1200, 390]) {
  test(`shows totals, chart and countries at ${width}`, async ({ page }) => {
    const bad = [];
    page.on('console', (m) => m.type() === 'error' && bad.push(m.text()));
    page.on('pageerror', (e) => bad.push(e.message));
    page.on('request', (r) => !r.url().startsWith('http://localhost') && !r.url().startsWith('data:') && bad.push(r.url()));
    await serve(page, { json: data });
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.getByTestId('cases')).toHaveText('1,234,567');
    await expect(page.getByTestId('deaths')).toHaveText('7,654');
    await expect(page.getByTestId('newCases')).toHaveText('4,321');
    await expect(page.getByText('13 December 2026').first()).toBeVisible();
    await expect(page.getByRole('img', { name: /weekly/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'India' })).toBeVisible();
    await expect(page.locator('article', { hasText: 'Brazil' })).toContainText('not reported');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    expect(bad).toEqual([]);
  });
}

test('searching filters countries and says when none match', async ({ page }) => {
  await serve(page, { json: data });
  await page.goto('/');
  const search = page.getByLabel('Search a country');
  await search.fill('ind');
  await expect(page.locator('article')).toHaveCount(1);
  await search.fill('zzz');
  await expect(page.getByText('No country matches')).toBeVisible();
});

test('the chart range can be changed', async ({ page }) => {
  await serve(page, { json: data });
  await page.goto('/');
  const all = page.getByRole('button', { name: 'Since 2020' });
  await all.click();
  await expect(all).toHaveAttribute('aria-pressed', 'true');
});

test('a failed load says so and can be retried', async ({ page }) => {
  await serve(page, { status: 502, json: { error: 'no' } });
  await page.goto('/');
  await expect(page.getByRole('alert')).toContainText('could not be loaded');
  await expect(page.getByTestId('cases')).toHaveCount(0);
  await page.unroute('**/api/stats');
  await serve(page, { json: data });
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByTestId('cases')).toHaveText('1,234,567');
});
