import { test, expect, Page } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';

const BASE_URL = 'https://www.saucedemo.com';
const PASSWORD = 'secret_sauce';

const USERS = {
  standard: 'standard_user',
  locked: 'locked_out_user',
  problem: 'problem_user',
  perf: 'performance_glitch_user',
  error: 'error_user',
  visual: 'visual_user',
};

async function saveScreenshot(page: Page, name: string) {
  const screenshotsDir = path.join(__dirname, '..', 'screenshots');
  if (!fs.existsSync(screenshotsDir)) fs.mkdirSync(screenshotsDir, { recursive: true });
  const filePath = path.join(screenshotsDir, `${name}.png`);
  await page.screenshot({ path: filePath, fullPage: true });
  console.log(`📸 Screenshot saved: ${filePath}`);
}

async function login(page: Page, username: string, password: string) {
  await page.goto(BASE_URL);
  await page.fill('[data-test="username"]', username);
  await page.fill('[data-test="password"]', password);
  await page.click('[data-test="login-button"]');
}

// ── Test Suite: Login ─────────────────────────────────────────────────────────

test.describe('Login Tests', () => {

  test('standard_user — successful login', async ({ page }) => {
    await login(page, USERS.standard, PASSWORD);
    await expect(page).toHaveURL(/inventory/);
    await expect(page.locator('.inventory_list')).toBeVisible();
    await saveScreenshot(page, 'login-standard_user-success');
  });

  test('locked_out_user — blocked with error message', async ({ page }) => {
    await login(page, USERS.locked, PASSWORD);
    const error = page.locator('[data-test="error"]');
    await expect(error).toBeVisible();
    const errorText = await error.textContent();
    console.log(`🔴 locked_out_user error: ${errorText}`);
    expect(errorText).toContain('locked out');
    await saveScreenshot(page, 'login-locked_out_user-error');
  });

  test('problem_user — successful login (UI bugs expected on inventory)', async ({ page }) => {
    await login(page, USERS.problem, PASSWORD);
    await expect(page).toHaveURL(/inventory/);
    await saveScreenshot(page, 'login-problem_user-success');
  });

  test('performance_glitch_user — login may be slow', async ({ page }) => {
    const start = Date.now();
    await login(page, USERS.perf, PASSWORD);
    await expect(page).toHaveURL(/inventory/, { timeout: 30_000 });
    const elapsed = Date.now() - start;
    console.log(`⏱️ performance_glitch_user login took: ${elapsed}ms`);
    await saveScreenshot(page, 'login-performance_glitch_user-success');
  });

  test('error_user — login succeeds', async ({ page }) => {
    await login(page, USERS.error, PASSWORD);
    await expect(page).toHaveURL(/inventory/);
    await saveScreenshot(page, 'login-error_user-success');
  });

  test('visual_user — login succeeds', async ({ page }) => {
    await login(page, USERS.visual, PASSWORD);
    await expect(page).toHaveURL(/inventory/);
    await saveScreenshot(page, 'login-visual_user-success');
  });

  // ── Negative Login Tests ──────────────────────────────────────────────────

  test('wrong password — error message displayed', async ({ page }) => {
    await login(page, USERS.standard, 'wrong_password');
    const error = page.locator('[data-test="error"]');
    await expect(error).toBeVisible();
    const errorText = await error.textContent();
    console.log(`🔴 Wrong password error: ${errorText}`);
    expect(errorText).toContain('Username and password do not match');
    await saveScreenshot(page, 'login-wrong-password-error');
  });

  test('blank username and password — error message displayed', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.click('[data-test="login-button"]');
    const error = page.locator('[data-test="error"]');
    await expect(error).toBeVisible();
    const errorText = await error.textContent();
    console.log(`🔴 Blank fields error: ${errorText}`);
    expect(errorText).toContain('Username is required');
    await saveScreenshot(page, 'login-blank-fields-error');
  });

  test('blank password only — error message displayed', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.fill('[data-test="username"]', USERS.standard);
    await page.click('[data-test="login-button"]');
    const error = page.locator('[data-test="error"]');
    await expect(error).toBeVisible();
    const errorText = await error.textContent();
    console.log(`🔴 Blank password error: ${errorText}`);
    expect(errorText).toContain('Password is required');
    await saveScreenshot(page, 'login-blank-password-error');
  });

  test('error dismissed with X button', async ({ page }) => {
    await login(page, USERS.locked, PASSWORD);
    const error = page.locator('[data-test="error"]');
    await expect(error).toBeVisible();
    await page.click('[data-test="error-button"]');
    await expect(error).not.toBeVisible();
    await saveScreenshot(page, 'login-error-dismissed');
  });

});
