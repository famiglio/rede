---
id: eslint-plugin-vuoto
description: 'Find invisible and unusual spaces in your code.'
labels: [famiglio, quality, tooling]
---

# @famiglio/eslint-plugin-vuoto

> Find invisible and unusual spaces in your code.

---

## Purpose

These characters often arrive with copied text, and can cause errors that you cannot see. This ESLint plugin finds them, and `eslint --fix` removes them or replaces them with normal spaces and line breaks.

## Prerequisites

- The project uses [ESLint](./eslint.md).

## Dependencies

- `eslint` 10
- `@famiglio/eslint-plugin-vuoto`, or `@famiglio/eslint-plugin`, which includes it

---

## Turn it on

### Correct way

If you use `@famiglio/eslint-plugin`, it is already on: its configurations include it.

Otherwise, install it and add its preset:

```bash
pnpm add -D @famiglio/eslint-plugin-vuoto
```

`eslint.config.mjs`:

```js
import { defineConfig } from 'eslint/config';
import vuoto from '@famiglio/eslint-plugin-vuoto';

export default defineConfig([vuoto.configs.recommended]);
```

### Bad way

- Adding the preset after `famiglio.configs.recommended`, which already has it.
- Expecting it to check Markdown or YAML. It checks only JavaScript and TypeScript.

## Keep some on purpose

### Correct way

Turn the rule off only for the folder that needs the characters, such as translations. French, for example, uses non-breaking spaces:

```js
{
  files: ['**/locales/**/*.ts'],
  rules: { 'vuoto/non-breaking-space': 'off' },
},
```

Every rule also has the options `skipComments`, `skipStrings`, `skipTemplates`, and `skipJSXText`.

### Bad way

Turning the rule off for the whole project.

---

## Examples

```bash
pnpm exec eslint --fix .
```

---

## Verification

```bash
pnpm exec eslint .
```

## Troubleshooting

| Problem                                  | Solution                                                     |
| ---------------------------------------- | ------------------------------------------------------------ |
| A test needs one of these characters     | Turn the rule off for that file.                             |
| ESLint reports a space that looks normal | It is a different character. Run `pnpm exec eslint --fix .`. |

## Related

- [ESLint](./eslint.md): Find likely bugs and inconsistent code.
