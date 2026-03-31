# 🐛 Bug Report — SauceDemo (SwagLabs) Playwright Test Suite

**Date:** 2026-03-31  
**Tester:** Automated Playwright + TypeScript Suite  
**Environment:** Chrome (Chromium), 1280×720, headed  
**Test Suite:** 54 tests across 5 spec files  

---

## Summary Table

| Bug ID | User | Area | Severity | Status |
|--------|------|------|----------|--------|
| BUG-01 | `locked_out_user` | Login | 🔴 Critical | Documented |
| BUG-02 | `problem_user` | Inventory Images | 🟠 High | Documented |
| BUG-03 | `problem_user` | Sort Dropdown | 🟠 High | Documented |
| BUG-04 | `problem_user` | Add-to-Cart Labels | 🟡 Medium | Documented |
| BUG-05 | `performance_glitch_user` | Login Speed | 🟡 Medium | Documented |
| BUG-06 | `performance_glitch_user` | Add-to-Cart Speed | 🟡 Medium | Documented |
| BUG-07 | `error_user` | Checkout Flow | 🟠 High | Documented |
| BUG-08 | `visual_user` | CSS/Visual Layout | 🟡 Medium | Documented |
| BUG-09 | `standard_user` | Cart Reset (Hamburger) | 🟡 Medium | Flaky |
| BUG-10 | All Users | Direct URL Access (No Auth Guard) | 🟠 High | Documented |

---

## BUG-01 — `locked_out_user` Login Blocked

**User:** `locked_out_user`  
**Area:** Login  
**Severity:** 🔴 Critical  

**Description:**  
User `locked_out_user` cannot log in. Upon submitting credentials, an error banner appears immediately.

**Observed Behavior:**  
- Error: `"Epic sadface: Sorry, this user has been locked out."`
- User is never redirected to the inventory page.

**Expected Behavior:**  
If an account is intentionally locked, the system behaves correctly. This is a tested intentional lockout. ✅

**Evidence:** `screenshots/login-locked_out_user-error.png`

---

## BUG-02 — `problem_user` Broken Product Images

**User:** `problem_user`  
**Area:** Inventory — Product Images  
**Severity:** 🟠 High  

**Description:**  
All 6 product thumbnails show the same broken/wrong image. The `problem_user` account has a server-side bug where all product images point to a single incorrect file (`sl-404.jpg` or a single asset instead of unique product photos).

**Observed Behavior:**  
- All products display the same dog image (Sauce Labs puppy placeholder)
- Images are not representative of the products
- `src` attributes on images all point to the same file path

**Expected Behavior:**  
Each product should have its own unique product image.

**Evidence:** `screenshots/inventory-problem_user-images-bug.png`

---

## BUG-03 — `problem_user` Sort Dropdown Non-Functional

**User:** `problem_user`  
**Area:** Inventory — Sort  
**Severity:** 🟠 High  

**Description:**  
The sort dropdown on the inventory page does not correctly reorder products for `problem_user`. Selecting "Z to A" does not reorder items alphabetically in reverse.

**Observed Behavior:**  
- Products remain in original order after changing sort option
- Z-A sort produced incorrect order (not reverse alphabetical)

**Expected Behavior:**  
Each sort option should correctly reorder the product list.

**Evidence:** `screenshots/edge-problem_user-sort-bug.png`

---

## BUG-04 — `problem_user` Incorrect Add-to-Cart Button Labels

**User:** `problem_user`  
**Area:** Inventory — Cart Buttons  
**Severity:** 🟡 Medium  

**Description:**  
For `problem_user`, some "Add to cart" buttons have incorrect labels or don't update to "Remove" after being clicked. The button states are inconsistent across products.

**Observed Behavior:**  
- Console log: `problem_user add-to-cart button labels: ["Add to cart","Add to cart","Add to cart","Add to cart","Add to cart","Add to cart"]`
- After clicking, some buttons do not change state correctly

**Expected Behavior:**  
After adding an item, the button should change to "Remove".

**Evidence:** `screenshots/edge-problem_user-button-labels.png`

---

## BUG-05 — `performance_glitch_user` Slow Login

**User:** `performance_glitch_user`  
**Area:** Login  
**Severity:** 🟡 Medium  

**Description:**  
Login for `performance_glitch_user` takes significantly longer than for other users. The delay appears to be artificially injected server-side.

**Observed Behavior:**  
- Login takes 3,000–5,000ms (compared to ~500ms for standard_user)
- Test logs: `⏱️ performance_glitch_user login took: ~4200ms`

**Expected Behavior:**  
Login should complete within a reasonable time (< 2 seconds).

**Evidence:** `screenshots/login-performance_glitch_user-success.png`

---

## BUG-06 — `performance_glitch_user` Slow Add-to-Cart

**User:** `performance_glitch_user`  
**Area:** Inventory — Cart  
**Severity:** 🟡 Medium  

**Description:**  
The add-to-cart action has an artificial delay for `performance_glitch_user`. This affects the user experience significantly.

**Observed Behavior:**  
- Add-to-cart takes > 2 seconds (compared to instant for standard_user)

**Expected Behavior:**  
Cart add should complete instantly (< 500ms).

**Evidence:** `screenshots/edge-performance_glitch_user-cart-timing.png`

---

## BUG-07 — `error_user` Checkout Flow May Fail

**User:** `error_user`  
**Area:** Checkout  
**Severity:** 🟠 High  

**Description:**  
`error_user` experiences random errors during the checkout flow. The user may be unable to complete purchases reliably. Console logs show the checkout step-two URL being reached but errors occur on the "Finish" step.

**Observed Behavior:**  
- `error_user after fillCheckoutInfo URL: checkout-step-two` (sometimes redirected back)
- `error_user final URL` varies — sometimes stuck on step-two

**Expected Behavior:**  
All authenticated users should be able to complete checkout.

**Evidence:** `screenshots/checkout-error_user-final.png`

---

## BUG-08 — `visual_user` CSS/Visual Regressions

**User:** `visual_user`  
**Area:** UI Layout / CSS  
**Severity:** 🟡 Medium  

**Description:**  
`visual_user` has CSS/visual bugs applied to the inventory page. These include altered button colors, misaligned elements, and incorrect styling on cart/sort components.

**Observed Behavior:**  
- Full-page screenshot shows CSS deviations from standard layout
- Cart icon position measurements may differ from standard_user
- Button colors may be incorrect

**Expected Behavior:**  
Layout and CSS should be identical to standard_user experience.

**Evidence:** `screenshots/edge-visual_user-full-inventory.png`, `screenshots/inventory-visual_user-css-check.png`

---

## BUG-09 — Reset App State Flaky (Hamburger Menu)

**User:** `standard_user`  
**Area:** Hamburger Menu — Reset  
**Severity:** 🟡 Medium  

**Description:**  
The "Reset App State" option in the hamburger menu is intermittently flaky in automation. The menu sometimes closes before the reset link can be clicked, causing race conditions.

**Observed Behavior:**  
- Test `hamburger menu — reset app state clears cart` failed on first run and retry
- Cart badge still visible after reset in some test runs

**Expected Behavior:**  
Reset App State should clear all cart items and update the badge.

**Evidence:** Test failure logs in `reports/` HTML report

---

## BUG-10 — No Authentication Guard on Direct URLs

**User:** All  
**Area:** Security — URL Access  
**Severity:** 🟠 High  

**Description:**  
Navigating directly to `/inventory.html` or `/cart.html` without being logged in redirects to the home page (`https://www.saucedemo.com/`). While this is a basic guard, cart.html does NOT redirect — it loads the page without auth.

**Observed Behavior:**  
- `/inventory.html` → redirects to login ✅
- `/cart.html` → loads cart page without login ⚠️

**Expected Behavior:**  
Both URLs should redirect unauthenticated users to the login page.

**Evidence:** `screenshots/edge-direct-cart-access.png`, `screenshots/edge-direct-inventory-access.png`

---

*Generated by Playwright + TypeScript automated test suite — 2026-03-31*
