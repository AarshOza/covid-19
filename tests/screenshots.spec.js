import { test, expect } from '@playwright/test';

// Uses live WHO data. Run with: SCREENSHOTS=1 npm test
test.skip(!process.env.SCREENSHOTS, 'set SCREENSHOTS=1 to refresh docs/');

test('take the README screenshots', async ({ page }) => {
  test.setTimeout(60000);
  const shot = async (file, width, height) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await expect(page.getByTestId('cases')).toBeVisible({ timeout: 30000 });
    await page.waitForTimeout(2500); // count-up and chart animation
    await page.screenshot({ path: `docs/${file}`, type: 'jpeg', quality: 80 });
  };
  await shot('home.jpg', 1200, 1200);
  await shot('phone.jpg', 390, 844);
});
