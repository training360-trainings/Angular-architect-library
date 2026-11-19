import { test, expect } from '@playwright/test';

test('has title', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('h1').innerText()).toContain('ngc-form-controls');
});

test('rating updates the form value', async ({ page }) => {
  await page.goto('/');
  await page.locator('ngc-rating button').nth(4).click();
  await expect(page.getByTestId('form-value')).toContainText('"rating": 5');
});

test('save button submits the form', async ({ page }) => {
  await page.goto('/');
  await page.locator('ngc-save-button button').click();
  await expect(page.getByTestId('saved-value')).toContainText(
    '"country": "HU"'
  );
});
