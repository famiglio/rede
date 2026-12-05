---
id: configure-typescript
description: 'Use strict settings, and separate checking, building, and testing.'
labels: [tooling, typescript]
---

# TypeScript

> Use strict settings, and separate checking, building, and testing.

---

## Purpose

Strict settings find mistakes while you write. Separate configurations keep test code out of your package. `@famiglio/typescript-config` has ready-made presets for each kind of project.

## Prerequisites

- You know if the project runs in Node.js or uses a bundler.

## Dependencies

- `typescript` 5.5 or later. With ESLint, `typescript` must be earlier than 6.1: install TypeScript 7 as `@typescript/native` (`npm:typescript@7.1.0-beta`), and TypeScript 6 as `typescript` (`npm:@typescript/typescript6@^6.0.2`).
- `@types/node`, for Node.js projects
- Optional: `@famiglio/typescript-config`

---

## Separate the configurations

### Correct way

| File                  | Purpose                                             |
| --------------------- | --------------------------------------------------- |
| `tsconfig.json`       | Checks the source, scripts, and configuration files |
| `tsconfig.build.json` | Builds `src/` into `dist/`                          |
| `tests/tsconfig.json` | Checks the tests                                    |

### Bad way

One configuration for everything. Test functions are then available in your source code.

## Choose the presets

### Correct way

For a Node.js library:

`tsconfig.json`:

```json
{ "extends": "@famiglio/typescript-config/check/node-library.json" }
```

`tsconfig.build.json`:

```json
{ "extends": "@famiglio/typescript-config/build/node-library.json" }
```

`tests/tsconfig.json`:

```json
{
  "extends": [
    "@famiglio/typescript-config/check/node-library.json",
    "@famiglio/typescript-config/test/vitest.json"
  ]
}
```

There are presets for Node.js apps, Express, React, Next.js, Astro, SvelteKit, and Cloudflare Workers too.

### Bad way

The `Bundler` module resolution in a Node.js library. The code compiles, but Node.js cannot find the imports.

## Write strict code

### Correct way

```ts
import type { Options } from './options.js';

export function port(env: Record<string, string | undefined>): number {
  return Number(env['PORT'] ?? 3000);
}
```

Relative imports end in `.js`, types use `import type`, exported functions have a return type, and record keys use brackets.

### Bad way

```ts
import { Options } from './options';

export function port(env: any) {
  return Number(env.PORT);
}
```

---

## Examples

```json
{
  "scripts": {
    "build": "tsc -p tsconfig.build.json",
    "lint:types": "tsc -p tsconfig.json && tsc -p tests"
  }
}
```

---

## Verification

```bash
pnpm exec tsc -p tsconfig.json
pnpm exec tsc -p tests
```

## Troubleshooting

| Problem                                               | Solution                                               |
| ----------------------------------------------------- | ------------------------------------------------------ |
| `Relative import paths need explicit file extensions` | Add `.js` to the import.                               |
| The editor and the command line show different errors | Use the project's version of TypeScript in the editor. |
| Test functions are available in the source code       | Give the tests their own `tsconfig.json`.              |

## Related

- [ESLint](./configure-eslint.md): Find likely bugs and inconsistent code.
