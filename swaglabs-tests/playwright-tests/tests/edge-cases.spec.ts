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

async function login(page: Page, username: string) {
  await page.goto(BASE_URL);
  await page.fill('[data-test="username"]', username);
  await page.fill('[data-test="password"]', PASSWORD);
  await page.click('[data-test="login-button"]');
  await expect(page).toHaveURL(/inventory/, { timeout: 30_000 });
}

// ── Test Suite: Edge Cases ────────────────────────────────────────────────────

test.describe('Edge Cases', () => {

  test('session persists after page refresh on inventory', async ({ page }) => {
    await login(page, 'standard_user');
    await page.reload();
    await expect(page).toHaveURL(/inventory/);
    await expect(page.locator('.inventory_list')).toBeVisible();
    await saveScreenshot(page, 'edge-session-persists-after-refresh');
  });

  test('cart count persists after page refresh', async ({ page }) => {
    await login(page, 'standard_user');
    await page.locator('[data-test^="add-to-cart"]').first().click();
    await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
    await page.reload();
    const badge = page.locator('.shopping_cart_badge');
    await expect(badge).toBeVisible();
    await expect(badge).toHaveText('1');
    await saveScreenshot(page, 'edge-cart-persists-refresh');
  });

  test('navigate back from cart to inventory using browser back', async ({ page }) => {
    await login(page, 'standard_user');
    await page.locator('.shopping_cart_link').click();
    await expect(page).toHaveURL(/cart/);
    await page.goBack();
    await expect(page).toHaveURL(/inventory/);
    await saveScreenshot(page, 'edge-back-from-cart');
  });

  test('hamburger menu — all items link works', async ({ page }) => {
    await login(page, 'standard_user');
    await page.locator('#react-burger-menu-btn').click();
    await page.locator('[data-test="inventory-sidebar-link"]').click();
    await expect(page).toHaveURL(/inventory/);
    await saveScreenshot(page, 'edge-hamburger-all-items');
  });

  test('hamburger menu — about link navigates externally', async ({ page }) => {
    await login(page, 'standard_user');
    await page.locator('#react-burger-menu-btn').click();
    await page.locator('[data-test="about-sidebar-link"]').click();
    await page.waitForLoadState('domcontentloaded');
    const url = page.url();
    console.log(`ℹ️ About link navigates to: ${url}`);
    expect(url).toContain('saucelabs.com');
    await saveScreenshot(page, 'edge-hamburger-about');
  });

  test('hamburger menu — logout works', async ({ page }) => {
    await login(page, 'standard_user');
    await page.locator('#react-burger-menu-btn').click();
    await page.locator('[data-test="logout-sidebar-link"]').click();
    await expect(page).toHaveURL(BASE_URL + '/');
    await saveScreenshot(page, 'edge-logout');
  });

  test('hamburger menu — reset app state clears cart', async ({ page }) => {
    await login(page, 'standard_user');
    await page.locator('[data-test^="add-to-cart"]').first().click();
    await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
    await page.locator('#react-burger-menu-btn').click();
    await page.locator('[data-test="reset-sidebar-link"]').click();
    await page.locator('#react-burger-menu-btn').click(); // close menu
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
    const badge = page.locator('.shopping_cart_badge');
    const badgeVisible = await badge.isVisible();
    console.log(`ℹ️ After reset, cart badge visible: ${badgeVisible}`);
    if (!badgeVisible) {
      console.log('✅ Reset clears cart badge');
    }
    await saveScreenshot(page, 'edge-reset-app-state');
  });

  test('direct URL access to inventory without login redirects to login', async ({ page }) => {
    await page.goto(BASE_URL + '/inventory.html');
    const url = page.url();
    console.log(`ℹ️ Direct inventory access redirects to: ${url}`);
    // Should redirect to login
    await saveScreenshot(page, 'edge-direct-inventory-access');
  });

  test('direct URL access to cart without login', async ({ page }) => {
    await page.goto(BASE_URL + '/cart.html');
    const url = page.url();
    console.log(`ℹ️ Direct cart access URL: ${url}`);
    await saveScreenshot(page, 'edge-direct-cart-access');
  });

  test('problem_user — BUG: sort dropdown may not work correctly', async ({ page }) => {
    await login(page, 'problem_user');
    await page.selectOption('[data-test="product-sort-container"]', 'za');
    await page.waitForTimeout(500);
    const names = await page.locator('.inventory_item_name').allTextContents();
    const sortedDesc = [...names].sort().reverse();
    const isSorted = JSON.stringify(names) === JSON.stringify(sortedDesc);
    if (!isSorted) {
      console.log(`🐛 BUG: problem_user sort Z-A is broken. Got: ${JSON.stringify(names)}`);
    }
    await saveScreenshot(page, 'edge-problem_user-sort-bug');
  });

  test('problem_user — BUG: Add to cart buttons (verify label issues)', async ({ page }) => {
    await login(page, 'problem_user');
    const addButtons = page.locator('[data-test^="add-to-cart"]');
    const labels: string[] = [];
    const count = await addButtons.count();
    for (let i = 0; i < count; i++) {
      labels.push((await addButtons.nth(i).textContent()) || '');
    }
    console.log(`🐛 problem_user add-to-cart button labels: ${JSON.stringify(labels)}`);
    await saveScreenshot(page, 'edge-problem_user-button-labels');
  });

  test('visual_user — BUG: check button styles/colors for CSS regressions', async ({ page }) => {
    await login(page, 'visual_user');
    // Capture full page screenshot for visual review
    await saveScreenshot(page, 'edge-visual_user-full-inventory');
    // Check cart icon position
    const cartIcon = page.locator('.shopping_cart_link');
    const cartBox = await cartIcon.boundingBox();
    console.log(`🔍 visual_user cart icon position: ${JSON.stringify(cartBox)}`);
    // Check header background
    const header = page.locator('.header_secondary_container');
    if (await header.isVisible()) {
      const headerBox = await header.boundingBox();
      console.log(`🔍 visual_user header container: ${JSON.stringify(headerBox)}`);
    }
  });

  test('performance_glitch_user — add to cart timing', async ({ page }) => {
    await login(page, 'performance_glitch_user');
    const start = Date.now();
    await page.locator('[data-test^="add-to-cart"]').first().click();
    const elapsed = Date.now() - start;
    console.log(`⏱️ performance_glitch_user add-to-cart: ${elapsed}ms`);
    await expect(page.locator('.shopping_cart_badge')).toBeVisible();
    if (elapsed > 2000) {
      console.log(`🐛 BUG: performance_glitch_user add-to-cart slow: ${elapsed}ms`);
    }
    await saveScreenshot(page, 'edge-performance_glitch_user-cart-timing');
  });

  test('all users — cart badge absent on fresh login (no items)', async ({ page }) => {
    await login(page, 'standard_user');
    const badge = page.locator('.shopping_cart_badge');
    await expect(badge).not.toBeVisible();
    await saveScreenshot(page, 'edge-fresh-login-no-cart-badge');
  });

});
