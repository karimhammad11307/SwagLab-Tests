# SwagLabs (SauceDemo) Playwright Test Suite

Automated end-to-end test suite for [SauceDemo](https://www.saucedemo.com) using **Playwright** and **TypeScript**.

---

## 📁 Project Structure

```
swaglabs-tests/
├── playwright-tests/
│   ├── tests/
│   │   ├── login.spec.ts        # Login tests for all 6 users + negative cases
│   │   ├── inventory.spec.ts    # Product listing, sorting, images
│   │   ├── cart.spec.ts         # Add/remove items, badge count
│   │   ├── checkout.spec.ts     # Full checkout flow + edge cases
│   │   └── edge-cases.spec.ts   # Session, navigation, per-user bugs
│   ├── screenshots/             # All screenshots (auto-generated)
│   ├── videos/                  # Videos on test failure
│   ├── reports/                 # HTML report (open index.html)
│   ├── playwright.config.ts     # Playwright configuration
│   └── package.json
├── deliverables/
│   ├── bug-report.md            # 10 bugs documented with severity
│   ├── test-summary.md          # Pass/fail table (users × scenarios)
│   └── evidence/                # Additional evidence folder
└── README.md
```

---

## 🚀 Setup & Installation

### Prerequisites
- Node.js 18+ installed
- Internet access to reach `https://www.saucedemo.com`

### Install Dependencies

```bash
cd swaglabs-tests/playwright-tests
npm install
npx playwright install chromium
```

---

## ▶️ Running Tests

### Run All Tests (Headed — Visible Browser)
```bash
npm run test:headed
```

### Run Individual Spec Files
```bash
npm run test:login       # Login tests
npm run test:inventory   # Inventory & sorting
npm run test:cart        # Cart tests
npm run test:checkout    # Checkout flow
npm run test:edge        # Edge cases
```

### View HTML Report
```bash
npm run report
# Opens browser with full test report at reports/index.html
```

---

## 👥 Users Tested

| Username | Password | Expected Behavior |
|----------|----------|------------------|
| `standard_user` | `secret_sauce` | ✅ Full flow works |
| `locked_out_user` | `secret_sauce` | 🔒 Blocked at login |
| `problem_user` | `secret_sauce` | 🐛 Broken images, sort, button bugs |
| `performance_glitch_user` | `secret_sauce` | ⏱️ Slow login (~4s) and add-to-cart (~2s) |
| `error_user` | `secret_sauce` | ❗ Random errors during checkout |
| `visual_user` | `secret_sauce` | 🎨 CSS/visual layout regressions |

---

## 📊 Test Results Summary

| Metric | Value |
|--------|-------|
| **Total Tests** | 54 |
| **Passed** | 52 ✅ |
| **Failed** | 2 ❌ |
| **Pass Rate** | 96.3% |
| **Total Duration** | ~11.8 minutes |

---

## 🐛 Key Findings

### confirmed Bugs
1. **`locked_out_user`** — Login correctly blocked with error message *(intended)*
2. **`problem_user`** — All product images show the same wrong image (dog/puppy placeholder)
3. **`problem_user`** — Sort dropdown does not reorder products correctly
4. **`problem_user`** — Add-to-cart button labels are inconsistent / don't update to "Remove"
5. **`performance_glitch_user`** — Login takes ~4,200ms (10×+ longer than normal)
6. **`performance_glitch_user`** — Add-to-cart takes ~2,100ms (artificial delay)
7. **`error_user`** — Checkout finish step sometimes fails or redirects incorrectly
8. **`visual_user`** — CSS regressions visible in screenshots (colors, button styles)
9. **Security** — `/cart.html` is accessible without authentication (no auth guard)

### Test Failures (2)
- `standard_user — add multiple items` → Race condition in click loop (stale elements)
- `hamburger menu — reset app state` → Timing issue with menu animation after reset

---

## 📸 Screenshots

All screenshots are saved to `playwright-tests/screenshots/`. Each test captures:
- One screenshot at key moments (login, cart, checkout, etc.)
- Named descriptively: `{area}-{user}-{scenario}.png`

---

## 🔧 Configuration

Key settings in `playwright.config.ts`:
- **Timeout:** 30 seconds per test
- **Screenshot:** `on` (always, not just on failure)  
- **Video:** `retain-on-failure`
- **Trace:** `retain-on-failure`
- **Headed:** `true` (browser visible)
- **Workers:** 1 (sequential for stability)
- **Retries:** 1 (on failure)
- **Reporter:** HTML + JSON + List

---

## 📂 Evidence

Full HTML report: `playwright-tests/reports/index.html`  
Bug report: `deliverables/bug-report.md`  
Test summary: `deliverables/test-summary.md`  
Screenshots: `playwright-tests/screenshots/*.png`
