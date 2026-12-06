---
id: writing-file-headers
description: 'Start each source file with a short comment that says why it exists.'
labels: [code, documentation, typescript, python]
---

# File headers

> Start each source file with a short comment that says why it exists.

---

## Purpose

A header tells a reader what a file is for, and what happens when it is imported, before they read the code. Documentation tools such as TypeDoc and Sphinx show it.

## Prerequisites

- None

## Dependencies

- Optional: ESLint with `@famiglio/eslint-plugin` for JSDoc, and Ruff for Python docstrings

---

## Write the header

### Correct way

One sentence about the role of the file in the system. Then, only when they apply: side effects, environment variables, and an example for the main export.

### Bad way

`User helpers` at the top of `user-helpers.ts`, or a list of every function in the file. The reader learns nothing.

## Leave the history to Git

### Correct way

Keep authors, dates, and changes in Git, where `git log` and `git blame` show them.

### Bad way

`@author`, `@date`, and a change log in the header. Nobody updates them, so they become wrong.

---

## Examples

TypeScript:

```ts
/**
 * @file Session lifecycle: token refresh and storage.
 *
 * On a 401 response, refreshes the token once, then redirects to the login
 * route. Reads `SESSION_STORAGE_KEY`, which is required.
 */
```

Python:

```python
"""Stripe webhook handler and signature verification.

Environment variables:
    STRIPE_WEBHOOK_SECRET: Required. Verifies the payload signatures.
"""
```

---

## Verification

```bash
uv run ruff check --select D100 .
```

Every Python module has a docstring. In TypeScript, every hand-written file starts with `@file`.

## Troubleshooting

| Problem                               | Solution                                                               |
| ------------------------------------- | ---------------------------------------------------------------------- |
| The Python docstring is not `__doc__` | Move it above the imports: it must be the first statement of the file. |
| TypeDoc shows no package page         | Add `@packageDocumentation` to the comment of the entry point.         |

## Related

- [Code comments with JSDoc](./write-jsdoc.md): Document the code you export, so people can read it in their editor.
