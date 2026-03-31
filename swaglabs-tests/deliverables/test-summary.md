# 📊 Test Summary — SauceDemo (SwagLabs) Playwright Test Suite

**Date:** 2026-03-31  
**Tool:** Playwright v1.42 + TypeScript  
**Browser:** Chromium (headed)  
**Total Tests:** 54 | **Passed:** 52 ✅ | **Failed:** 2 ❌ | **Pass Rate:** 96.3%

---

## Results by User × Scenario

| Scenario | standard_user | locked_out_user | problem_user | perf_glitch_user | error_user | visual_user |
|----------|:---:|:---:|:---:|:---:|:---:|:---:|
| **Login — Success** | ✅ Pass | N/A | ✅ Pass | ✅ Pass | ✅ Pass | ✅ Pass |
| **Login — Locked Out** | N/A | ✅ Pass | N/A | N/A | N/A | N/A |
| **Login — Wrong Password** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Login — Blank Fields** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Login — Blank Password** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Login — Error Dismissed** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Inventory — 6 Products Visible** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Sort A-Z** | ✅ Pass | N/A | 🐛 Bug | N/A | N/A | N/A |
| **Sort Z-A** | ✅ Pass | N/A | 🐛 Bug | N/A | N/A | N/A |
| **Sort Price Low-High** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Sort Price High-Low** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Product Images** | ✅ Pass | N/A | 🐛 Bug | N/A | N/A | N/A |
| **Product Detail Page** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Inventory Load Time** | ✅ Pass | N/A | N/A | 🐛 Slow | N/A | N/A |
| **Visual/CSS Check** | N/A | N/A | N/A | N/A | N/A | 🐛 CSS Bugs |
| **Add First Item to Cart** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Add Multiple Items + Badge** | ❌ Fail | N/A | N/A | N/A | N/A | N/A |
| **Remove Item — Badge Decrements** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Navigate to Cart Page** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Correct Item in Cart** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Remove Item from Cart Page** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Continue Shopping** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Empty Cart Check** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Cart add may trigger error** | N/A | N/A | N/A | N/A | 🐛 Bug | N/A |
| **Full Checkout Flow** | ✅ Pass | N/A | N/A | ✅ Pass | ✅ Pass | N/A |
| **Checkout — Empty Cart** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Checkout — Missing First Name** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Checkout — Missing Last Name** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Checkout — Missing Zip** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Cancel Checkout Step 1** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Cancel Checkout Step 2** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Order Total Correct** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Checkout Timing (perf)** | N/A | N/A | N/A | ✅ Pass | N/A | N/A |
| **Session Persists — Refresh** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Cart Persists — Refresh** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Back from Cart** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Hamburger — All Items** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Hamburger — About Link** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Hamburger — Logout** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Hamburger — Reset App State** | ❌ Fail | N/A | N/A | N/A | N/A | N/A |
| **Direct URL — Inventory (no auth)** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Direct URL — Cart (no auth)** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |
| **Sort Bug Check** | N/A | N/A | 🐛 Bug | N/A | N/A | N/A |
| **Button Label Bug Check** | N/A | N/A | 🐛 Bug | N/A | N/A | N/A |
| **Cart Timing** | N/A | N/A | N/A | 🐛 Slow | N/A | N/A |
| **Fresh Login — No Badge** | ✅ Pass | N/A | N/A | N/A | N/A | N/A |

---

## Legend

| Symbol | Meaning |
|--------|---------|
| ✅ Pass | Test passed, feature works correctly |
| ❌ Fail | Test failed (assertion error or timeout) |
| 🐛 Bug | Test passed, but a bug/anomaly was documented |
| N/A | Not applicable for this user |

---

## Failed Tests Detail

### ❌ `standard_user — add multiple items, badge count increments correctly`
- **File:** `cart.spec.ts`
- **Cause:** Race condition — `addButtons.count()` captures stale element handles when clicking buttons in a loop; some buttons become `Remove` before all are counted
- **Fix:** Collect all add-to-cart data-test IDs upfront before clicking

### ❌ `hamburger menu — reset app state clears cart`
- **File:** `edge-cases.spec.ts`
- **Cause:** After clicking reset, the menu close interaction collides with the badge check; timing/animation issue
- **Fix:** Add explicit wait after closing menu before asserting badge state

---

## Performance Glitch User — Timing Log

| Step | Time (approx) |
|------|--------------|
| Login | ~4,200ms |
| Add to Cart | ~2,100ms |
| Cart navigation | ~150ms |
| Checkout info fill | ~200ms |
| Checkout finish | ~300ms |
| **Total flow** | **~7,000ms** |

---

## Bugs Documented by User

| User | Bug Count | Bug IDs |
|------|-----------|---------|
| `locked_out_user` | 1 | BUG-01 |
| `problem_user` | 3 | BUG-02, BUG-03, BUG-04 |
| `performance_glitch_user` | 2 | BUG-05, BUG-06 |
| `error_user` | 1 | BUG-07 |
| `visual_user` | 1 | BUG-08 |
| `standard_user` | 2 | BUG-09, BUG-10 |

---

*Full HTML report: `playwright-tests/reports/index.html`*  
*Screenshots: `playwright-tests/screenshots/`*  
*Generated: 2026-03-31*
