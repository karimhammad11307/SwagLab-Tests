import { test, expect, Page } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';

const BASE_URL = 'https://www.saucedemo.com';
const PASSWORD = 'secret_sauce';

async function saveScreenshot(page: Page, name: string) {
  const screenshotsDir = path.join(__dirname, '..', 'screenshots');
  if (!fs.existsSync(screenshotsDir)) fs.mkdirSync(screenshotsDir, { recursive: true });
  await page.screenshot({ path: path.join(screenshotsDir, `${name}.png`), fullPage: true });
}

async function loginAndGoToInventory(page: Page, username: string) {
  await page.goto(BASE_URL);
  await page.fill('[data-test="username"]', username);
  await page.fill('[data-test="password"]', PASSWORD);
  await page.click('[data-test="login-button"]');
  await expect(page).toHaveURL(/inventory/, { timeout: 30_000 });
}

// ── Test Suite: Cart ──────────────────────────────────────────────────────────

test.describe('Cart Tests', () => {

  test('standard_user — add first product to cart, badge shows 1', async ({ page }) => {
    await loginAndGoToInventory(page, 'standard_user');
    await page.locator('[data-test^="add-to-cart"]').first().click();
    const badge = page.locator('.shopping_cart_badge');
    await expect(badge).toBeVisible();
    await expect(badge).toHaveText('1');
    await saveScreenshot(page, 'cart-badge-1');
  });

  test('standard_user — add multiple items, badge count increments correctly', async ({ page }) => {
    await loginAndGoToInventory(page, 'standard_user');
    const addButtons = page.locator('[data-test^="add-to-cart"]');
    const count = await addButtons.count();
    for (let i = 0; i < count; i++) {
      await addButtons.nth(i).click();
    }
    const badge = page.locator('.shopping_cart_badge');
    await expect(badge).toHaveText(String(count));
    console.log(`✅ Added ${count} items, badge shows ${count}`);
    await saveScreenshot(page, 'cart-badge-all-items');
  });

  test('standard_user — remove item from cart on inventory page, badge decrements', async ({ page }) => {
    await loginAndGoToInventory(page, 'standard_user');
    const addButtons = page.locator('[data-test^="add-to-cart"]');
    await addButtons.first().click();
    await addButtons.nth(1).click();
    await expect(page.locator('.shopping_cart_badge')).toHaveText('2');
    // Remove first item
    await page.locator('[data-test^="remove"]').first().click();
    await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
    await saveScreenshot(page, 'cart-remove-item-decrement');
  });

  test('standard_user — cart icon navigates to cart page', async ({ page }) => {
    await loginAndGoToInventory(page, 'standard_user');
    await page.locator('[data-test^="add-to-cart"]').first().click();
    await page.locator('.shopping_cart_link').click();
    await expect(page).toHaveURL(/cart/);
    await saveScreenshot(page, 'cart-page-navigation');
  });

  test('standard_user — first product is listed correctly in cart', async ({ page }) => {
    await loginAndGoToInventory(page, 'standard_user');
    const firstName = await page.locator('.inventory_item_name').first().textContent();
    await page.locator('[data-test^="add-to-cart"]').first().click();
    await page.locator('.shopping_cart_link').click();
    await expect(page).toHaveURL(/cart/);
    const cartItemName = page.locator('.cart_item_label .inventory_item_name');
    await expect(cartItemName).toHaveText(firstName!.trim());
    await saveScreenshot(page, 'cart-item-correct');
  });

  test('standard_user — remove item from cart page', async ({ page }) => {
    await loginAndGoToInventory(page, 'standard_user');
    await page.locator('[data-test^="add-to-cart"]').first().click();
    await page.locator('.shopping_cart_link').click();
    await expect(page).toHaveURL(/cart/);
    await page.locator('[data-test^="remove"]').first().click();
    await expect(page.locator('.cart_item')).toHaveCount(0);
    const badge = page.locator('.shopping_cart_badge');
    await expect(badge).not.toBeVisible();
    await saveScreenshot(page, 'cart-remove-item-from-cart-page');
  });

  test('standard_user — continue shopping navigates back to inventory', async ({ page }) => {
    await loginAndGoToInventory(page, 'standard_user');
    await page.locator('.shopping_cart_link').click();
    await expect(page).toHaveURL(/cart/);
    await page.locator('[data-test="continue-shopping"]').click();
    await expect(page).toHaveURL(/inventory/);
    await saveScreenshot(page, 'cart-continue-shopping');
  });

  test('standard_user — empty cart shows no items', async ({ page }) => {
    await loginAndGoToInventory(page, 'standard_user');
    await page.locator('.shopping_cart_link').click();
    await expect(page).toHaveURL(/cart/);
    await expect(page.locator('.cart_item')).toHaveCount(0);
    await saveScreenshot(page, 'cart-empty');
  });

  test('error_user — add to cart may trigger error', async ({ page }) => {
    await loginAndGoToInventory(page, 'error_user');
    await page.locator('[data-test^="add-to-cart"]').first().click();
    await page.waitForTimeout(1000);
    const errorBanner = page.locator('.error-message-container');
    if (await errorBanner.isVisible()) {
      const errText = await errorBanner.textContent();
      console.log(`🐛 BUG: error_user add-to-cart error: ${errText}`);
    }
    await saveScreenshot(page, 'cart-error_user-add-bug');
  });

});
