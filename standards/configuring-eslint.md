---
id: configuring-eslint
description: 'Find likely bugs and inconsistent code.'
labels: [tooling, quality]
---

# ESLint

> Find likely bugs and inconsistent code.

---

## Purpose

[ESLint](https://eslint.org/) reports problems while you write, and fixes some of them for you. `@famiglio/eslint-plugin` gives every project the same rules for JavaScript, TypeScript, JSON, Markdown, CSS, and shell scripts.

## Prerequisites

- The project has a `package.json`.

## Dependencies

- `eslint` 10
- `typescript` 4.8.4 or later, but earlier than 6.1
- Optional: `@famiglio/eslint-plugin`

---

## Install it

### Correct way

With the spellbook configs:

```bash
pnpm dlx @famiglio/sbx init eslint
```

By hand:

```bash
pnpm add -D @famiglio/eslint-plugin eslint typescript
```

`eslint.config.mjs`:

```js
import { defineConfig } from 'eslint/config';
import famiglio from '@famiglio/eslint-plugin';

export default defineConfig([famiglio.configs.recommended]);
```

For a Next.js app, use `famiglio.configs.nextjs` instead.

### Bad way

Installing TypeScript 7. `typescript-eslint` does not support it, and ESLint fails with `Cannot read properties of undefined`.

## Change a rule

### Correct way

Put your changes after the configuration, so they win:

```js
export default defineConfig([
  famiglio.configs.recommended,
  {
    files: ['scripts/**/*.ts'],
    rules: { 'jsdoc/require-jsdoc': 'off' },
  },
]);
```

The Famiglio configurations also find invisible and unusual spaces, such as zero-width or non-breaking spaces. If some files need them, such as translations, turn the rule off for that folder only:

```js
{
  files: ['**/locales/**/*.ts'],
  rules: { 'vuoto/non-breaking-space': 'off' },
},
```

### Bad way

- Putting your changes first. The configuration then overrides them.
- Turning a rule off for the whole project because one folder needs it.

## Handle a problem

### Correct way

Fix the code. If the rule is wrong for one line, turn it off there and write the reason:

```js
// eslint-disable-next-line no-console -- This is the output of the command.
console.log(result);
```

### Bad way

```js
/* eslint-disable */
```

---

## Examples

```bash
pnpm exec eslint --no-warn-ignored .
pnpm exec eslint --no-warn-ignored --fix .
```

`--no-warn-ignored` keeps ESLint quiet when a Git hook passes it an ignored file.

---

## Verification

```bash
pnpm exec eslint --no-warn-ignored .
```

It reports no errors.

## Troubleshooting

| Problem                                       | Solution                                                              |
| --------------------------------------------- | --------------------------------------------------------------------- |
| `eslint.config.ts` does not load              | Install `jiti`, or rename the file to `eslint.config.mjs`.            |
| Frontmatter in Markdown is reported as errors | Set `languageOptions: { frontmatter: 'yaml' }` for `**/*.md`.         |
| Imports change order each time you save       | Turn off "organize imports" in the editor.                            |
| ESLint and Prettier disagree                  | Run `eslint --fix`. The configuration runs Prettier as its last rule. |

## Related

- [CSpell](./configuring-cspell.md): Find spelling mistakes in code and documentation.
- [EditorConfig](./configuring-editorconfig.md): Give everyone the same indentation and line endings in any editor.
