---
name: writing-file-headers
description: Write the header comment of a source file - its role in the system, side effects and environment variables, an example for the main export - as a JSDoc @file block in JavaScript and TypeScript, @packageDocumentation for a TypeDoc entry point, or a module docstring in Python (PEP 257), with no authors, dates, or change logs. Use when creating a source file, or writing or reviewing the comment at the top of one.
license: MIT
metadata:
  author: famiglio
  category: code
---

# Writing File Headers

Give each source file a short header that says why the file exists and what happens when it is imported, so a reader understands it before reading the code.

## Procedure

1. **Say what the file is for in the system,** in one sentence. Never restate the file name: `User helpers` in `user-helpers.ts` says nothing. Never list every function: the exports and their comments do that.

2. **Add what a reader cannot see from the imports,** each in its own paragraph, only when it applies:
   - side effects of importing the file, such as global state, a connection, or a registered handler;
   - the environment variables it reads, and which ones are required;
   - the main export and a short example, when the file exposes one class, hook, or API that is not obvious.

3. **Leave out metadata.** Never write `@author`, `@date`, `@version`, or a change log: Git records them, and comments go stale.

4. **Keep small files short.** A small, self-explanatory file gets one sentence. Do not skip it: the `rules/jsdoc.md` rule requires a header in every hand-written TypeScript file, and Ruff's `D100` a docstring in every Python module.

5. **Use the form of the language:**

   - **JavaScript and TypeScript:** a `/** @file … */` block at the top, before the imports. Never repeat the types (see the `write-jsdoc` skill).

     ```ts
     /**
      * @file Session lifecycle: token refresh and storage.
      *
      * On a 401 response, refreshes the token once, then redirects to the login
      * route. Reads `SESSION_STORAGE_KEY`, which is required.
      */
     ```

   - **The entry point of a package documented with TypeDoc,** such as `src/index.ts`: `@packageDocumentation`, with `@remarks` for the context and `@example` for the main API. TypeDoc shows it as the package page.

   - **Python:** a module docstring as the first statement of the file, before the imports, so that it becomes `__doc__`. A summary line, a blank line, then the details, in the Google style:

     ```python
     """Stripe webhook handler and signature verification.

     Dispatches the verified events to the task queue.

     Environment variables:
         STRIPE_WEBHOOK_SECRET: Required. Verifies the payload signatures.
     """

     import os
     ```

   - **Shell scripts and other languages:** a comment block after the shebang, with the same content and the usage.

6. **Update the header in the same commit** as a change to the role, side effects, or environment variables of the file.

## Verification

```bash
git ls-files '*.ts' '*.tsx' '*.js' '*.mjs' | xargs grep -L '@file'
uv run ruff check --select D100 .
```

`grep` lists only generated files, and Ruff finds no module without a docstring. Read each header: it says why the file exists, and holds no authors or dates.
