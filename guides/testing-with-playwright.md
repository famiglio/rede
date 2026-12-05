---
id: testing-with-playwright
description: 'Test your application in a real browser, the way a person uses it.'
labels: [tooling, testing, frontend]
---

# Playwright

> Test your application in a real browser, the way a person uses it.

---

## Purpose

[Playwright](https://playwright.dev/) finds problems that smaller tests miss, such as a button that does nothing.

## Prerequisites

- The application runs on your computer.
- The browsers are installed. Install them with `pnpm exec playwright install`.

## Dependencies

- `@playwright/test`

---

## Find elements

### Correct way

```ts
page.getByRole('button', { name: 'Sign in' });
```

### Bad way

```ts
page.locator('#app > div:nth-child(3) .btn');
```

This breaks when the design changes.

## Wait for the result

### Correct way

```ts
await expect(page.getByText('Welcome')).toBeVisible();
```

### Bad way

```ts
await page.waitForTimeout(3000);
```

This is too short on a slow day, and wastes time on every other day.

## Keep tests independent

### Correct way

Give each test its own data.

### Bad way

Two tests that use the same account. They run at the same time and affect each other.

---

## Examples

`e2e/login.spec.ts`:

```ts
import { expect, test } from '@playwright/test';

test('signs in', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('ada@example.com');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL('/home');
});
```

```bash
pnpm exec playwright test
pnpm exec playwright show-report
```

---

## Verification

```bash
pnpm exec playwright test --repeat-each=3
```

The tests pass every time.

## Troubleshooting

| Problem                     | Solution                                                             |
| --------------------------- | -------------------------------------------------------------------- |
| A test fails only sometimes | Replace fixed waits with assertions, and give the test its own data. |
| A test fails only in CI     | Open its trace, which shows each step with screenshots.              |
| The browser is missing      | Run `pnpm exec playwright install`.                                  |

## Related

- [TypeScript](./configuring-typescript.md): Use strict settings, and separate checking, building, and testing.
