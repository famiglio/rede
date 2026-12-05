---
name: eslint-plugin-vuoto
description: Report and fix invisible, zero-width, non-breaking, and other unusual Unicode spaces in JavaScript and TypeScript with @famiglio/eslint-plugin-vuoto. Covers the presets, the 13 vuoto/* rules, their skip options, and per-folder overrides. Use when ESLint should catch hidden whitespace, or when a vuoto/* rule fails.
license: MIT
compatibility: Requires eslint 10.
metadata:
  author: famiglio
  category: tooling
---

# ESLint Plugin Vuoto

`@famiglio/eslint-plugin-vuoto` reports unusual Unicode spaces in JavaScript, TypeScript, and JSX, and fixes them with `eslint --fix`. It checks only the files that ESLint lints: not Markdown or YAML.

## Prerequisites

- The project uses ESLint flat config. Use the `eslint` skill first if it does not.

## Procedure

1. **Check whether it is already on.** The `recommended` and `nextjs` configurations of `@famiglio/eslint-plugin` already include `vuoto.configs.recommended`. In that case, skip to step 3: never add the preset a second time.

2. **Otherwise, install it and add the `recommended` preset**, after any other configuration:

   ```bash
   pnpm add -D @famiglio/eslint-plugin-vuoto
   ```

   ```js
   import { defineConfig } from 'eslint/config';
   import vuoto from '@famiglio/eslint-plugin-vuoto';

   export default defineConfig([vuoto.configs.recommended]);
   ```

   `recommended` sets all 13 rules to `error`. `strict` and `all` are the same today. `off` turns them all off.

3. **Allow the characters only where they are needed.** Prefer turning a rule off for one folder:

   ```js
   {
     files: ['**/locales/**/*.ts'],
     rules: { 'vuoto/non-breaking-space': 'off' },
   },
   ```

   Every rule also takes `skipComments`, `skipStrings`, `skipTemplates`, and `skipJSXText`, all `false` by default.

4. **Never "fix" test data or snapshots** that hold these characters on purpose. Turn the rules off for those files.

| Rule                          | Characters                                       | Fix             |
| ----------------------------- | ------------------------------------------------ | --------------- |
| `vuoto/byte-order-mark`       | `U+FEFF`                                         | Removed         |
| `vuoto/zero-width`            | `U+200B`, `U+200C`, `U+200D`, `U+2060`, `U+FEFF` | Removed         |
| `vuoto/invisible-separators`  | `U+2060`, `U+FEFF`                               | Removed         |
| `vuoto/non-breaking-space`    | `U+00A0`                                         | A space         |
| `vuoto/narrow-no-break-space` | `U+202F`                                         | A space         |
| `vuoto/em-space`              | `U+2003`                                         | A space         |
| `vuoto/en-space`              | `U+2002`                                         | A space         |
| `vuoto/ideographic-space`     | `U+3000`                                         | A space         |
| `vuoto/visible-misc-spaces`   | `U+2000` to `U+200A`, `U+205F`                   | A space         |
| `vuoto/line-separator`        | `U+2028`                                         | A line break    |
| `vuoto/paragraph-separator`   | `U+2029`                                         | Two line breaks |
| `vuoto/form-feed`             | `U+000C`                                         | A line break    |
| `vuoto/vertical-tab`          | `U+000B`                                         | A line break    |

## Verification

```bash
pnpm exec eslint --no-warn-ignored .
```

It reports no `vuoto/*` problems.
