---
description: Find lost, swallowed, or leaked errors in a module, and fix them so each error keeps its cause and is logged once.
argument-hint: '<path or module>'
skills:
  - handle-typescript-error
  - handle-api-error
  - write-structured-logs
  - validate-input
---

# Harden error handling

Review the error handling of `<path or module>`, and fix it.

Look for:

- Empty `catch` blocks, and errors that lose their cause. Use the `handle-typescript-error` skill.
- HTTP errors in more than one format, or with internal details. Use the `handle-api-error` skill.
- Errors logged as text, logged twice, or not logged. Use the `write-structured-logs` skill.
- Untrusted data that is used before it is checked. Use the `validate-input` skill.

Show me the findings, ranked by risk, before you change code. Then fix them one commit at a time, with a test for each fix.
