---
id: configuring-prettier
description: 'Format your files automatically.'
labels: [tooling, formatting]
---

# Prettier

> Format your files automatically.

---

## Purpose

With [Prettier](https://prettier.io/), nobody has to discuss spaces and quotes in a review. `@famiglio/prettier-config` also formats `package.json`, shell scripts, TOML, XML, `.properties`, and `.editorconfig` files.

## Prerequisites

- The project has a `package.json`.

## Dependencies

- `prettier` 3
- Optional: `@famiglio/prettier-config`

---

## Install it

### Correct way

With the spellbook configs:

```bash
pnpm dlx @famiglio/sbx init prettier
```

By hand:

```bash
pnpm add -D @famiglio/prettier-config prettier
```

`prettier.config.mjs`:

```js
export { default } from '@famiglio/prettier-config';
```

With pnpm, also add this to `pnpm-workspace.yaml`, then run `pnpm install`:

```yaml
publicHoistPattern:
  - '*prettier-plugin-*'
  - '@prettier/plugin-*'
```

### Bad way

Leaving out `publicHoistPattern` with pnpm. Prettier then cannot find the plugins, and fails with `Cannot find package 'prettier-plugin-…'`.

## Add a framework

### Correct way

Install the plugin, and combine the configurations with `mergeConfigs`:

```bash
pnpm add -D prettier-plugin-astro prettier-plugin-tailwindcss
```

```js
import { astro, mergeConfigs, tailwind } from '@famiglio/prettier-config';

export default mergeConfigs(astro, tailwind);
```

The configurations are `astro`, `svelte`, `tailwind`, `sql`, `nginx`, and `multiline-arrays`.

### Bad way

Joining the `plugins` arrays by hand. The Tailwind CSS plugin must be last, and `mergeConfigs` puts it there for you.

## Format the files

### Correct way

Turn on "format on save" in your editor, or format in a Git hook. Pass `--ignore-unknown`, so Prettier skips files that it does not support.

### Bad way

Aligning code by hand. Prettier changes it again.

---

## Examples

```bash
pnpm exec prettier --ignore-unknown --write .
pnpm exec prettier --ignore-unknown --check .
```

---

## Verification

```bash
pnpm exec prettier --ignore-unknown --check .
```

## Troubleshooting

| Problem                              | Solution                                                          |
| ------------------------------------ | ----------------------------------------------------------------- |
| `package.json` keys are not sorted   | The plugins did not load. Check `publicHoistPattern`.             |
| The editor formats files differently | Choose Prettier as the default formatter, and run `pnpm install`. |
| Prettier changes generated files     | Add them to `.prettierignore`.                                    |
| ESLint reports Prettier problems     | Run `pnpm exec eslint --fix .` or `prettier --write`.             |

## Related

- [EditorConfig](./configuring-editorconfig.md): Give everyone the same indentation and line endings in any editor.
- [ESLint](./configuring-eslint.md): Find likely bugs and inconsistent code.
