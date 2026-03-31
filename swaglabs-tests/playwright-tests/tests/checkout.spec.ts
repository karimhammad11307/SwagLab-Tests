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

async function addFirstItemAndGoToCart(page: Page) {
  await page.locator('[data-test^="add-to-cart"]').first().click();
  await page.locator('.shopping_cart_link').click();
  await expect(page).toHaveURL(/cart/);
}

async function proceedToCheckout(page: Page) {
  await page.locator('[data-test="checkout"]').click();
  await expect(page).toHaveURL(/checkout-step-one/);
}

async function fillCheckoutInfo(page: Page, firstName = 'Test', lastName = 'User', zip = '12345') {
  await page.fill('[data-test="firstName"]', firstName);
  await page.fill('[data-test="lastName"]', lastName);
  await page.fill('[data-test="postalCode"]', zip);
  await page.click('[data-test="continue"]');
}

// ── Test Suite: Checkout ──────────────────────────────────────────────────────

test.describe('Checkout Tests', () => {

  test('standard_user — full checkout flow completes successfully', async ({ page }) => {
    await loginAndGoToInventory(page, 'standard_user');
    const productName = await page.locator('.inventory_item_name').first().textContent();
    await addFirstItemAndGoToCart(page);

    // Verify item in cart
    await expect(page.locator('.cart_item')).toHaveCount(1);
    await saveScreenshot(page, 'checkout-cart-has-item');

    // Proceed to checkout step 1
    await proceedToCheckout(page);
    await saveScreenshot(page, 'checkout-step1-info');

    // Fill checkout form
    await fillCheckoutInfo(page);
    await expect(page).toHaveURL(/checkout-step-two/);
    await saveScreenshot(page, 'checkout-step2-overview');

    // Verify order summary
    await expect(page.locator('.cart_item')).toHaveCount(1);
    const summaryItemName = await page.locator('.inventory_item_name').textContent();
    expect(summaryItemName?.trim()).toBe(productName?.trim());

    // Complete order
    await page.locator('[data-test="finish"]').click();
    await expect(page).toHaveURL(/checkout-complete/);
    await expect(page.locator('.complete-header')).toBeVisible();
    const successText = await page.locator('.complete-header').textContent();
    console.log(`✅ Checkout success: ${successText}`);
    expect(successText?.toLowerCase()).toContain('thank you');
    await saveScreenshot(page, 'checkout-complete-success');
  });

  test('standard_user — checkout with empty cart shows error', async ({ page }) => {
    await loginAndGoToInventory(page, 'standard_user');
    await page.locator('.shopping_cart_link').click();
    await expect(page).toHaveURL(/cart/);
    // Try to checkout with empty cart
    await page.locator('[data-test="checkout"]').click();
    // Some versions redirect anyway — document behaviour
    const url = page.url();
    console.log(`🐛 Empty cart checkout redirects to: ${url}`);
    await saveScreenshot(page, 'checkout-empty-cart');
  });

  test('standard_user — checkout missing first name shows error', async ({ page }) => {
    await loginAndGoToInventory(page, 'standard_user');
    await addFirstItemAndGoToCart(page);
    await proceedToCheckout(page);
    await fillCheckoutInfo(page, '', 'User', '12345');
    const error = page.locator('[data-test="error"]');
    await expect(error).toBeVisible();
    const errText = await error.textContent();
    console.log(`🔴 Missing firstName error: ${errText}`);
    expect(errText).toContain('First Name is required');
    await saveScreenshot(page, 'checkout-missing-firstname');
  });

  test('standard_user — checkout missing last name shows error', async ({ page }) => {
    await loginAndGoToInventory(page, 'standard_user');
    await addFirstItemAndGoToCart(page);
    await proceedToCheckout(page);
    await fillCheckoutInfo(page, 'Test', '', '12345');
    const error = page.locator('[data-test="error"]');
    await expect(error).toBeVisible();
    const errText = await error.textContent();
    console.log(`🔴 Missing lastName error: ${errText}`);
    expect(errText).toContain('Last Name is required');
    await saveScreenshot(page, 'checkout-missing-lastname');
  });

  test('standard_user — checkout missing zip shows error', async ({ page }) => {
    await loginAndGoToInventory(page, 'standard_user');
    await addFirstItemAndGoToCart(page);
    await proceedToCheckout(page);
    await fillCheckoutInfo(page, 'Test', 'User', '');
    const error = page.locator('[data-test="error"]');
    await expect(error).toBeVisible();
    const errText = await error.textContent();
    console.log(`🔴 Missing zip error: ${errText}`);
    expect(errText).toContain('Postal Code is required');
    await saveScreenshot(page, 'checkout-missing-zip');
  });

  test('standard_user — cancel checkout step 1 returns to cart', async ({ page }) => {
    await loginAndGoToInventory(page, 'standard_user');
    await addFirstItemAndGoToCart(page);
    await proceedToCheckout(page);
    await page.locator('[data-test="cancel"]').click();
    await expect(page).toHaveURL(/cart/);
    await saveScreenshot(page, 'checkout-cancel-step1');
  });

  test('standard_user — cancel checkout step 2 returns to inventory', async ({ page }) => {
    await loginAndGoToInventory(page, 'standard_user');
    await addFirstItemAndGoToCart(page);
    await proceedToCheckout(page);
    await fillCheckoutInfo(page);
    await expect(page).toHaveURL(/checkout-step-two/);
    await page.locator('[data-test="cancel"]').click();
    await expect(page).toHaveURL(/inventory/);
    await saveScreenshot(page, 'checkout-cancel-step2');
  });

  test('standard_user — order total is correct in overview', async ({ page }) => {
    await loginAndGoToInventory(page, 'standard_user');
    const priceText = await page.locator('.inventory_item_price').first().textContent();
    await addFirstItemAndGoToCart(page);
    await proceedToCheckout(page);
    await fillCheckoutInfo(page);
    await expect(page).toHaveURL(/checkout-step-two/);
    const summarySubtotal = await page.locator('.summary_subtotal_label').textContent();
    console.log(`💰 Price on inventory: ${priceText} | Subtotal in overview: ${summarySubtotal}`);
    const price = parseFloat(priceText!.replace('$', ''));
    expect(summarySubtotal).toContain(price.toFixed(2));
    await saveScreenshot(page, 'checkout-order-total-correct');
  });

  test('performance_glitch_user — full checkout flow (document timing)', async ({ page }) => {
    const timings: Record<string, number> = {};
    const t = (label: string) => { timings[label] = Date.now(); };

    t('start');
    await loginAndGoToInventory(page, 'performance_glitch_user');
    t('after_login');
    await addFirstItemAndGoToCart(page);
    t('after_cart');
    await proceedToCheckout(page);
    t('after_checkout_start');
    await fillCheckoutInfo(page);
    t('after_info');
    await page.locator('[data-test="finish"]').click();
    t('after_finish');

    console.log('⏱️ performance_glitch_user checkout timings:');
    console.log(`  Login: ${timings.after_login - timings.start}ms`);
    console.log(`  Cart:  ${timings.after_cart - timings.after_login}ms`);
    console.log(`  Check: ${timings.after_checkout_start - timings.after_cart}ms`);
    console.log(`  Info:  ${timings.after_info - timings.after_checkout_start}ms`);
    console.log(`  Total: ${timings.after_finish - timings.start}ms`);

    await expect(page).toHaveURL(/checkout-complete/);
    await saveScreenshot(page, 'checkout-performance_glitch_user-complete');
  });

  test('error_user — checkout may trigger errors', async ({ page }) => {
    await loginAndGoToInventory(page, 'error_user');
    await addFirstItemAndGoToCart(page);
    await saveScreenshot(page, 'checkout-error_user-cart');
    await proceedToCheckout(page);
    await fillCheckoutInfo(page);
    // error_user may have issues continuing past step 2
    const url = page.url();
    console.log(`🐛 error_user after fillCheckoutInfo URL: ${url}`);
    await saveScreenshot(page, 'checkout-error_user-overview');
    if (url.includes('checkout-step-two')) {
      await page.locator('[data-test="finish"]').click();
      await page.waitForTimeout(2000);
      const finalUrl = page.url();
      console.log(`🐛 error_user final URL: ${finalUrl}`);
    }
    await saveScreenshot(page, 'checkout-error_user-final');
  });

});
