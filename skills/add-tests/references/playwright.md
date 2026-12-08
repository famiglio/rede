# Test with Playwright

Read this for end-to-end tests of a user flow in the browser.

Test the application in a real browser, the way a person uses it, without tests that fail only sometimes.

## Before you start

- The application starts with one command, such as `pnpm run dev`.
- The browsers are installed: `pnpm exec playwright install`, or `pnpm exec playwright install --with-deps` in CI.

## Steps

1. **Keep the tests in their own folder,** such as `e2e/`, with its own `e2e/tsconfig.json` (see the node-projects standard).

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

3. **Find elements the way a person does** (TT-10): `getByRole`, `getByLabel`, `getByPlaceholder`, `getByText`. Use `getByTestId` only when nothing else fits. Never use CSS paths such as `#app > div:nth-child(3)`.

4. **Wait with assertions, never with time** (TT-11). `await expect(locator).toBeVisible()` and `await expect(page).toHaveURL(…)` retry until they pass. Never call `page.waitForTimeout()`.

5. **Give each test its own data,** such as its own account. The tests run at the same time.

6. **In CI, forbid `test.only` and upload `playwright-report/`** when the tests fail (TT-12), so people can open the traces.

## Verification

```bash
pnpm exec playwright test --list
pnpm exec playwright test --repeat-each=3
grep -rn -e 'waitForTimeout(' -e 'test.only(' e2e/ || echo "No fixed waits or test.only."
```

The tests pass every time, and the last command finds nothing.
