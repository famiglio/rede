---
name: document-source-files
description: Document JavaScript, TypeScript and Python source files - a file header that says why the file exists, its side effects and environment variables, and JSDoc on every public export, without repeated types, authors or dates. Use when the user asks to document code or add comments, when ESLint reports a missing @file header or JSDoc, or when a file's role, side effects or environment variables change.
license: MIT
metadata:
  author: famiglio
  standard: javascript
---

# Document Source Files

Give every hand-written source file a header and every public export a comment, as the javascript standard says, so that a reader understands the code before reading it. Change the comments, never the code: when a name or a behavior is hard to explain, tell the user.

<!-- famiglio:requirements:start javascript -->
<!-- Copied from the javascript standard by `pnpm sync:skills`. Do not edit. -->

- **JS-1** (must) Write ES modules. Never use `require()` or `module.exports`, except in a `.cjs` or `.cts` file that says why in its header.
- **JS-2** (must) End relative imports with the file extension: `.js` in projects that compile TypeScript with `NodeNext`, and `.ts` in projects that run the `.ts` files directly.
- **JS-3** (must) Import Node.js built-ins with the `node:` prefix, and packages by the name in `package.json`, never from a URL, `npm:` or `jsr:`.
- **JS-4** (should) Keep imports free of side effects. For entry points that can also be imported, use a guard supported by the project's declared Node.js range, or require Node.js 24.2 or later for `import.meta.main`.
- **JS-5** (must) Start each hand-written source and configuration file with a `/** @file … */` block that says why the file exists, with its side effects and the environment variables it reads when it has them.
- **JS-6** (must not) Put `@author`, `@date`, `@version` or a change log in a header: Git records them.
- **JS-7** (must) Update a header in the same commit as a change to the role, side effects or environment variables of its file.
- **JS-8** (must) Document every public export, including interface members and the public methods of exported classes, starting with a plain sentence that says what it does or is.
- **JS-9** (should) Add `@returns` for functions that return a value, `@example` for APIs that are not obvious, and `{@link name}` for references.
- **JS-10** (must) Put scoped package names in backticks in JSDoc, such as `` `@famiglio/eslint-plugin` ``, so they are not read as tags.
- **JS-11** (should) In a JavaScript file, give the types of public exports in JSDoc, and check them with `// @ts-check` or `checkJs`. TypeScript files never repeat their types in JSDoc (TS-9).

<!-- famiglio:requirements:end -->

## Steps

1. **Read the files and their exports,** and the project's ESLint and `tsconfig` settings.
2. **Write the header** of each hand-written file with [references/headers.md](references/headers.md): why the file exists, its side effects and the environment variables it reads (JS-5). No authors, dates or versions (JS-6).
3. **Document each public export,** including interface members and the public methods of exported classes, starting with a plain sentence that says what it does or is (JS-8):

   ```ts
   /**
    * Finds the first free port from a starting point.
    * @param from The first port to try.
    * @returns The free port, or `undefined` if all are taken.
    * @example
    * const port = findPort(3000);
    */
   export function findPort(from: number): number | undefined {
     // …
   }
   ```

   - Add `@returns`, an `@example` for APIs that are not obvious, and `{@link name}` for references (JS-9).
   - In TypeScript, never repeat the types: `@param from The first port`, not `@param {number} from` (TS-9). In JavaScript, give them in JSDoc (JS-11).
   - Put scoped package names in backticks, such as `` `@famiglio/eslint-plugin` `` (JS-10).

4. **Check the modules while you read them.** CommonJS, imports without `node:` or without an extension, or exports without an explicit type break the javascript and typescript standards: fix them with [references/modules.md](references/modules.md) in a separate commit, or report them.
5. **List the exports that need a better name** for the user.
6. **Check** the result:

   ```sh
   git ls-files '*.ts' '*.tsx' '*.js' '*.mjs' | xargs grep -L '@file'
   pnpm lint:check
   ```

   `grep` lists only generated files, and `@famiglio/eslint-plugin` reports no missing header or JSDoc. Read the comments: they say why, and repeat no types.

## References

| File                                | Read it to                                            |
| ----------------------------------- | ----------------------------------------------------- |
| [headers.md](references/headers.md) | Write the header of a file, in any language.          |
| [modules.md](references/modules.md) | Fix the imports and the types of a TypeScript module. |
