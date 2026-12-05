---
name: eslint
description: Set up and extend ESLint flat configs with @famiglio/eslint-plugin, which covers JavaScript, TypeScript, JSON, Markdown, CSS, shell scripts, and Next.js. Covers rule overrides, ignores, Markdown frontmatter, monorepos, and the VS Code settings. Use when working on eslint.config.*, or when an ESLint check fails.
license: MIT
compatibility: Requires eslint 10, typescript >=4.8.4 <6.1.0, and Node.js.
metadata:
  author: famiglio
  category: tooling
---

# ESLint

Find likely bugs and inconsistent code with [ESLint](https://eslint.org/) flat configs.

## Prerequisites

- The project has a `package.json`.
- Read any existing `eslint.config.*`. A legacy `.eslintrc*` file must be migrated to a flat config: ESLint 10 does not read it.

## Procedure

1. **Install and configure.**
   - In a project that uses the spellbook configs, run `pnpm dlx @famiglio/sbx init eslint`.
   - By hand:

     ```bash
     pnpm add -D @famiglio/eslint-plugin eslint typescript
     ```

     `eslint.config.mjs`:

     ```js
     import { defineConfig } from 'eslint/config';
     import famiglio from '@famiglio/eslint-plugin';

     export default defineConfig([famiglio.configs.recommended]);
     ```

   For `eslint.config.ts`, also install `jiti`.

2. **Keep TypeScript inside the supported range**, `>=4.8.4 <6.1.0`. TypeScript 7 breaks `typescript-eslint`. If a package needs TypeScript 7, alias the `typescript` dependency to TypeScript 6, for example `"typescript": "npm:@typescript/typescript6@^6.0.2"`.

3. **Choose one configuration.**

   | Name          | Use it for                                                        |
   | ------------- | ----------------------------------------------------------------- |
   | `recommended` | Any project: JS, TS, JSON, Markdown, CSS, shell, then Prettier    |
   | `nextjs`      | A Next.js app: `recommended` plus React, Hooks, and Next.js rules |

   `json`, `markdown`, `css`, and `shell-bash` exist on their own, for projects that do not use `recommended`.

4. **Put overrides after the configuration**, so they win:

   ```js
   export default defineConfig([
     famiglio.configs.recommended,
     globalIgnores(['generated/**']),
     {
       files: ['scripts/**/*.ts'],
       rules: { 'jsdoc/require-jsdoc': 'off' },
     },
   ]);
   ```

   If Markdown files have YAML frontmatter, parse it, or ESLint reports its contents as Markdown:

   ```js
   {
     files: ['**/*.md'],
     language: 'markdown/gfm',
     languageOptions: { frontmatter: 'yaml' },
   },
   ```

   The `recommended` and `nextjs` configurations include the rules of `@famiglio/eslint-plugin-vuoto`, which find invisible and unusual spaces in JavaScript and TypeScript, such as `U+200B` and `U+00A0`. Never add the vuoto preset a second time. Where a file needs these characters, such as translations or test data, turn the rule off for that folder only:

   ```js
   {
     files: ['**/locales/**/*.ts'],
     rules: { 'vuoto/non-breaking-space': 'off' },
   },
   ```

5. **In a monorepo**, put one `eslint.config.*` at the root. Add one to a package only when it needs another configuration, such as `nextjs` in `apps/web`. ESLint 10 uses the nearest configuration of each file, and it replaces the root one instead of extending it, so the package configuration must hold everything that package needs. `nextjs` already includes the rules of `recommended`.

6. **Follow the rules of `recommended` in the code you write:** kebab-case file names, a JSDoc comment with a description on each function, method, and class, sorted imports, and `_` at the start of unused arguments.

7. **Turn a rule off only for one line, with the reason:**

   ```js
   // eslint-disable-next-line no-console -- This is the output of the command.
   ```

8. **In VS Code**, recommend `dbaeumer.vscode-eslint`, and set `source.fixAll.eslint` on save. Turn off `source.organizeImports`, so only ESLint sorts the imports.

## Verification

```bash
pnpm exec eslint --no-warn-ignored .
```

It reports no errors, and no `eslint-disable` comment lacks a reason.

<!-- cspell:ignore dbaeumer -->
