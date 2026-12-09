# Check Pages with axe

Read this to add automated accessibility checks to the Playwright tests.

axe finds the problems that a machine can see, such as missing names, low contrast and wrong ARIA. Run it on every main page and in every state that matters, such as an open dialog or a form with errors.

## Steps

1. **Install it** in the package that holds the end-to-end tests:

   ```sh
   pnpm add -D @axe-core/playwright
   ```

2. **Scan each page** for the WCAG 2.2 AA rules, in a test next to the others, in `e2e/` (TT-7):

   ```ts
   import AxeBuilder from '@axe-core/playwright';
   import { expect, test } from '@playwright/test';

   test('the sign-up page has no accessibility violations', async ({
     page,
   }) => {
     await page.goto('/sign-up');
     await page.getByRole('button', { name: 'Create account' }).click();

     const results = await new AxeBuilder({ page })
       .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
       .analyze();

     expect(results.violations).toEqual([]);
   });
   ```

   Reach each state through the interface, with locators by role, label or text (TT-10).

3. **Fix the violations** instead of disabling rules. Disable a rule only for content that the project does not control, such as a widget from another company, with `.exclude()` on its selector and a comment that says why.

4. **Test the keyboard** in the same tests: press `Tab` and check the focus with `expect(locator).toBeFocused()`, and press `Escape` in a dialog and check that the focus returns to its opener (AX-4, AX-5).

## Verification

```sh
pnpm exec playwright test
```

The tests pass, and a test fails when a label is removed on purpose.
