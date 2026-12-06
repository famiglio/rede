---
description: Add isolated tests to code that has none, from the behavior that callers depend on.
argument-hint: '<path or module>'
skills:
  - test-with-vitest
  - test-with-pytest
  - test-with-playwright
  - run-quality-checks
---

# Add tests

Add tests for `<path or module>`.

1. Read the code and list the behaviors that its callers depend on, with the edge cases and the errors. Show me the list before you write tests.
2. Write the tests with the skill for the project: `test-with-vitest` for TypeScript, `test-with-pytest` for Python, or `test-with-playwright` for a user flow in the browser.
3. Test the behavior, not the implementation. Do not change the code under test. If a test finds a bug, stop and tell me.
4. Run every check with the `run-quality-checks` skill.

When you finish, show me the coverage of `<path or module>` before and after.
