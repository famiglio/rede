---
name: testing-with-playwright
description: Write and run reliable Playwright end-to-end tests - user-facing locators, web-first assertions, isolated data, traces on failure, and a config that starts the app. Use when writing e2e tests, changing playwright.config.ts, or fixing a flaky or failing Playwright test.
license: MIT
compatibility: Requires @playwright/test and its browsers. Tested with 1.65.
metadata:
  author: famiglio
  category: testing
---

# Testing with Playwright

Test the application in a real browser, the way a person uses it, without tests that fail only sometimes.

## Prerequisites

- The application starts with one command, such as `pnpm run dev`.
- The browsers are installed: `pnpm exec playwright install`, or `pnpm exec playwright install --with-deps` in CI.

## Procedure

1. **Keep the tests in their own folder,** such as `e2e/`, with its own `e2e/tsconfig.json` (see the `configuring-typescript` skill).

2. **Configure** `playwright.config.ts`:

   ```ts
   import { defineConfig, devices } from '@playwright/test';

   const isCI = Boolean(process.env['CI']);

   export default defineConfig({
     testDir: './e2e',
     fullyParallel: true,
     forbidOnly: isCI,
     retries: isCI ? 2 : 0,
     reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
     use: {
       baseURL: process.env['PLAYWRIGHT_BASE_URL'] ?? 'http://127.0.0.1:3000',
       trace: 'on-first-retry',
       screenshot: 'only-on-failure',
     },
     projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
     webServer: {
       command: 'pnpm run dev',
       url: 'http://127.0.0.1:3000',
       reuseExistingServer: !isCI,
     },
   });
   ```

   `forbidOnly` makes CI fail on a forgotten `test.only`. The trace of a retried test shows each step with screenshots.

3. **Find elements the way a person does:** `getByRole`, `getByLabel`, `getByPlaceholder`, `getByText`. Use `getByTestId` only when nothing else fits. Never use CSS paths such as `#app > div:nth-child(3)`.

4. **Wait with assertions, never with time.** `await expect(locator).toBeVisible()` and `await expect(page).toHaveURL(…)` retry until they pass. Never call `page.waitForTimeout()`.

5. **Give each test its own data,** such as its own account. The tests run at the same time.

6. **In CI, upload `playwright-report/`** when the tests fail, so people can open the traces.

## Verification

```bash
pnpm exec playwright test --list
pnpm exec playwright test --repeat-each=3
grep -rn -e 'waitForTimeout(' -e 'test.only(' e2e/ || echo "No fixed waits or test.only."
```

The tests pass every time, and the last command finds nothing.
