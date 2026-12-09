---
name: add-tests
description: Add tests of the behavior that callers depend on - edge cases and errors included - with Vitest for JavaScript and TypeScript, pytest for Python and Playwright for user flows in the browser, isolated so they pass alone and in any order, with coverage. Use when the user asks to add, write or fix tests, when a change has no tests, when coverage drops, or when a test is flaky or depends on the order.
license: MIT
metadata:
  author: famiglio
  standard: testing
---

# Add Tests

Add tests that fail when the behavior they cover breaks, as the testing standard says, with the test tool of the language.

<!-- famiglio:requirements:start testing -->
<!-- Copied from the testing standard by `pnpm sync:skills`. Do not edit. -->

- **TT-1** (must) Test the behavior that callers depend on, including edge cases and errors, through the public API.
- **TT-2** (should) Use the real code and libraries, and mock only what cannot run in a test, such as a network service.
- **TT-3** (must) Make every test pass alone and in any order: restore mocks and environment changes after each test, and give each test its own data.
- **TT-4** (must) Write temporary files in the system's temporary folder, never in folders that Git tracks.
- **TT-5** (must not) Change the code under test only to make a new test pass. Report the bug instead.
- **TT-6** (must) Test JavaScript and TypeScript with Vitest, and import its functions explicitly instead of using globals.
- **TT-7** (must) Keep the tests in their own folder, `tests/` or `e2e/`, with their own type configuration. Repository scripts may keep a `*.test.ts` file next to the script.
- **TT-8** (must) Measure coverage, with V8 for Vitest and pytest-cov with branch coverage for pytest.
- **TT-9** (must) Configure pytest in strict mode, so unknown markers, configuration typos and passing `xfail` tests fail.
- **TT-10** (must) In Playwright, find elements by role, label or text, and use `getByTestId` only when nothing else fits. Never use CSS paths.
- **TT-11** (must not) Wait for a fixed time, such as `page.waitForTimeout()`. Wait with assertions that retry.
- **TT-12** (must) In CI, forbid `test.only`, and upload the Playwright report and traces when tests fail.

<!-- famiglio:requirements:end -->

## Steps

1. **Read how the project tests:** the `test` script, the test configuration, and the existing tests.
2. **List the behaviors that callers depend on,** with the edge cases and the errors (TT-1). Show the list to the user before writing the tests.
3. **Write the tests with the tool of the project** (TT-6, TT-7):

   | Code                       | Follow                                               |
   | -------------------------- | ---------------------------------------------------- |
   | JavaScript or TypeScript   | [references/vitest.md](references/vitest.md)         |
   | Python                     | [references/pytest.md](references/pytest.md)         |
   | A user flow in the browser | [references/playwright.md](references/playwright.md) |

4. **Test the behavior, not the implementation.** Use the real code and libraries, and mock only what cannot run, such as a paid API (TT-2).
5. **Isolate each test** (TT-3, TT-4): restore mocks and the environment after it, and write files only in the system's temporary folder.
6. **Never change the code under test** to make a new test pass (TT-5). When a test finds a bug, stop and tell the user.
7. **Check** the tests with the `run-quality-checks` skill, and the coverage before and after (TT-8):

   ```sh
   pnpm test:coverage
   ```

   The new tests pass alone and with the whole suite, and fail when the behavior they cover is broken: break it on purpose once to see them fail.

## References

| File                                      | Read it to                                      |
| ----------------------------------------- | ----------------------------------------------- |
| [vitest.md](references/vitest.md)         | Test JavaScript and TypeScript with Vitest.     |
| [pytest.md](references/pytest.md)         | Test Python with pytest and pytest-cov.         |
| [playwright.md](references/playwright.md) | Test user flows in the browser with Playwright. |
