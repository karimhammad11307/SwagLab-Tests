import { test, expect, Page } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';

const BASE_URL = 'https://www.saucedemo.com';
const PASSWORD = 'secret_sauce';

const USERS = {
  standard: 'standard_user',
  problem: 'problem_user',
  perf: 'performance_glitch_user',
  error: 'error_user',
  visual: 'visual_user',
};

const EXPECTED_PRODUCTS = [
  'Sauce Labs Backpack',
  'Sauce Labs Bike Light',
  'Sauce Labs Bolt T-Shirt',
  'Sauce Labs Fleece Jacket',
  'Sauce Labs Onesie',
  'Test.allTheThings() T-Shirt (Red)',
];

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

// ── Test Suite: Inventory ─────────────────────────────────────────────────────

test.describe('Inventory Page Tests', () => {

  test('standard_user — 6 products visible', async ({ page }) => {
    await loginAndGoToInventory(page, USERS.standard);
    const items = page.locator('.inventory_item');
    await expect(items).toHaveCount(6);
    for (const name of EXPECTED_PRODUCTS) {
      await expect(page.locator('.inventory_item_name').filter({ hasText: name })).toBeVisible();
    }
    await saveScreenshot(page, 'inventory-standard_user-6products');
  });

  test('standard_user — sort A to Z (default)', async ({ page }) => {
    await loginAndGoToInventory(page, USERS.standard);
    await page.selectOption('[data-test="product-sort-container"]', 'az');
    await page.waitForTimeout(500);
    const names = await page.locator('.inventory_item_name').allTextContents();
    const sorted = [...names].sort();
    expect(names).toEqual(sorted);
    console.log('✅ Sort A-Z: ', names);
    await saveScreenshot(page, 'inventory-sort-az');
  });

  test('standard_user — sort Z to A', async ({ page }) => {
    await loginAndGoToInventory(page, USERS.standard);
    await page.selectOption('[data-test="product-sort-container"]', 'za');
    await page.waitForTimeout(500);
    const names = await page.locator('.inventory_item_name').allTextContents();
    const sorted = [...names].sort().reverse();
    expect(names).toEqual(sorted);
    console.log('✅ Sort Z-A: ', names);
    await saveScreenshot(page, 'inventory-sort-za');
  });

  test('standard_user — sort Price Low to High', async ({ page }) => {
    await loginAndGoToInventory(page, USERS.standard);
    await page.selectOption('[data-test="product-sort-container"]', 'lohi');
    await page.waitForTimeout(500);
    const priceTexts = await page.locator('.inventory_item_price').allTextContents();
    const prices = priceTexts.map(p => parseFloat(p.replace('$', '')));
    const sorted = [...prices].sort((a, b) => a - b);
    console.log('💰 Prices Low-High: ', prices);
    expect(prices).toEqual(sorted);
    await saveScreenshot(page, 'inventory-sort-lohi');
  });

  test('standard_user — sort Price High to Low', async ({ page }) => {
    await loginAndGoToInventory(page, USERS.standard);
    await page.selectOption('[data-test="product-sort-container"]', 'hilo');
    await page.waitForTimeout(500);
    const priceTexts = await page.locator('.inventory_item_price').allTextContents();
    const prices = priceTexts.map(p => parseFloat(p.replace('$', '')));
    const sorted = [...prices].sort((a, b) => b - a);
    console.log('💰 Prices High-Low: ', prices);
    expect(prices).toEqual(sorted);
    await saveScreenshot(page, 'inventory-sort-hilo');
  });

  test('standard_user — product images load correctly', async ({ page }) => {
    await loginAndGoToInventory(page, USERS.standard);
    const images = page.locator('.inventory_item_img img');
    const count = await images.count();
    expect(count).toBe(6);
    for (let i = 0; i < count; i++) {
      const src = await images.nth(i).getAttribute('src');
      console.log(`🖼️ Product image [${i}] src: ${src}`);
      expect(src).toBeTruthy();
    }
    await saveScreenshot(page, 'inventory-standard_user-images');
  });

  test('problem_user — BUG CHECK: product images (may be broken)', async ({ page }) => {
    await loginAndGoToInventory(page, USERS.problem);
    const images = page.locator('.inventory_item_img img');
    const count = await images.count();
    const brokenImages: string[] = [];
    for (let i = 0; i < count; i++) {
      const src = await images.nth(i).getAttribute('src');
      // problem_user uses a single broken image for all products
      console.log(`🖼️ problem_user image [${i}]: ${src}`);
      if (src && src.includes('sl-404')) {
        brokenImages.push(`Image ${i}: ${src}`);
      }
    }
    if (brokenImages.length > 0) {
      console.log(`🐛 BUG: problem_user has broken images: ${brokenImages.join(', ')}`);
    }
    await saveScreenshot(page, 'inventory-problem_user-images-bug');
    // Document the bug — don't fail, just log
  });

  test('performance_glitch_user — inventory load time', async ({ page }) => {
    const start = Date.now();
    await loginAndGoToInventory(page, USERS.perf);
    const elapsed = Date.now() - start;
    console.log(`⏱️ performance_glitch_user inventory load: ${elapsed}ms`);
    await expect(page.locator('.inventory_list')).toBeVisible();
    await saveScreenshot(page, 'inventory-performance_glitch_user');
    if (elapsed > 3000) {
      console.log(`🐛 BUG: performance_glitch_user slow load detected: ${elapsed}ms`);
    }
  });

  test('error_user — inventory loads (random errors may appear)', async ({ page }) => {
    await loginAndGoToInventory(page, USERS.error);
    await expect(page.locator('.inventory_list')).toBeVisible();
    await saveScreenshot(page, 'inventory-error_user');
  });

  test('visual_user — inventory loads (visual/CSS bugs expected)', async ({ page }) => {
    await loginAndGoToInventory(page, USERS.visual);
    await expect(page.locator('.inventory_list')).toBeVisible();
    await saveScreenshot(page, 'inventory-visual_user-css-check');
    // Document CSS bugs by screenshot comparison
    const headerVisible = await page.locator('.app_logo').isVisible();
    console.log(`🐛 visual_user header logo visible: ${headerVisible}`);
  });

  test('standard_user — click product opens detail page', async ({ page }) => {
    await loginAndGoToInventory(page, USERS.standard);
    await page.locator('.inventory_item_name').first().click();
    await expect(page).toHaveURL(/inventory-item/);
    await expect(page.locator('.inventory_details_name')).toBeVisible();
    await saveScreenshot(page, 'inventory-product-detail');
  });

});
