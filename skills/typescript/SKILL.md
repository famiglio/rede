---
name: typescript
description: Set up strict tsconfig files with the @famiglio/typescript-config presets for Node.js libraries and apps, Express, React with Vite, Next.js, Astro, SvelteKit, and Cloudflare Workers. Separates type-checking (tsconfig.json), building (tsconfig.build.json), and tests (tests/tsconfig.json). Use when creating or changing tsconfig*.json files, or when writing code under these strict options.
license: MIT
compatibility: Requires typescript 5.5 or later (5.7 for build/node-native.json). Tested with TypeScript 6.
metadata:
  author: famiglio
  category: tooling
---

# TypeScript

Use strict settings, and give checking, building, and tests separate projects, so test types never reach the source and the build never holds test files.

## Prerequisites

- Know whether the project runs in Node.js or uses a bundler, and which test runner it uses.
- Read the existing `tsconfig*.json` files before you change them.

## Procedure

1. **Install:**

   ```bash
   pnpm add -D @famiglio/typescript-config typescript @types/node
   ```

   `sbx init` does not set up TypeScript. If the project also uses ESLint, keep TypeScript earlier than 6.1: `typescript-eslint` does not support TypeScript 7.

2. **Choose the presets.** `check/` presets type-check `src`, `scripts`, and `*.config.ts` without writing files. `build/` presets compile `src` to `dist`.

   | Project type                          | `tsconfig.json`                 | `tsconfig.build.json`             |
   | ------------------------------------- | ------------------------------- | --------------------------------- |
   | Node.js library                       | `check/node-library.json`       | `build/node-library.json`         |
   | Node.js library built by tsdown, tsup | `check/node-library.json`       | `build/node-library-bundled.json` |
   | Node.js app                           | `check/node-app.json`           | `build/node-app.json`             |
   | Express app                           | `check/express.json`            | `build/express.json`              |
   | Node.js app that runs `.ts` files     | `check/node-native.json`        | `build/node-native.json`          |
   | React library                         | `check/react-library.json`      | `build/react-library.json`        |
   | React app built by Vite               | See step 3                      | None: Vite builds it              |
   | Next.js app                           | `check/nextjs.json`             | None                              |
   | Astro site                            | `check/astro.json`              | None                              |
   | SvelteKit app                         | See step 3                      | None                              |
   | Cloudflare Worker                     | `check/cloudflare-workers.json` | None: Wrangler builds it          |

   ```json
   { "extends": "@famiglio/typescript-config/check/node-library.json" }
   ```

   Add only what the project needs after `extends`. Never extend files in `presets/layers/`.

3. **Special cases:**
   - **Vite:** `tsconfig.json` holds `"files": []` and `references` to `tsconfig.app.json` (extends `check/react-app.json`, adds `"types": ["vite/client"]`) and `tsconfig.node.json` (extends `check/vite-node.json`). Check with `tsc -b`.
   - **SvelteKit:** `"extends": ["./.svelte-kit/tsconfig.json", "@famiglio/typescript-config/check/sveltekit.json"]`. Use `svelte-check` for `.svelte` files.
   - **Cloudflare Workers:** run `wrangler types` first. With `nodejs_compat`, add `"types": ["node"]`.
   - **`build/node-library-bundled.json`** writes nothing: it checks that the exports have the explicit types the bundler needs.

4. **Give the tests their own project,** `tests/tsconfig.json` (or `e2e/tsconfig.json` for Playwright). List the `check/` preset first, then one `test/` preset:

   ```json
   {
     "extends": [
       "@famiglio/typescript-config/check/node-library.json",
       "@famiglio/typescript-config/test/vitest.json"
     ]
   }
   ```

   The `test/` presets are `vitest.json`, `vitest-globals.json`, `jest.json`, `node-test.json`, and `playwright.json`. Never use one alone: it has no strict settings.

5. **Add the scripts:**

   ```json
   "build": "tsc -p tsconfig.build.json",
   "lint:types": "tsc -p tsconfig.json && tsc -p tests"
   ```

   The build writes `dist/tsconfig.tsbuildinfo`: keep `*.tsbuildinfo` out of Git and out of the published package.

6. **Write code that the strict options accept:**
   - Relative imports end in `.js`, also in `.ts` files: `import { run } from './run.js'`. With the `node-native` presets, they end in `.ts`.
   - Import types with `import type`.
   - In libraries, exported functions and values have explicit types.
   - Check indexed access before use: `array[0]` can be `undefined`.
   - Read record keys with brackets: `process.env['PORT']`.
   - No `enum`, `namespace`, or parameter properties: use union types and plain objects.
   - Never use `any`: use `unknown` and narrow it.

7. **In VS Code**, use the project's TypeScript: set `"js/ts.tsdk.path": "node_modules/typescript/lib"` in `.vscode/settings.json`.

## Verification

```bash
pnpm exec tsc -p tsconfig.json
test ! -d tests || pnpm exec tsc -p tests
test ! -f tsconfig.build.json || pnpm exec tsc -p tsconfig.build.json
```

Every command finds no errors.

| Message                                               | Fix                                           |
| ----------------------------------------------------- | --------------------------------------------- |
| `Relative import paths need explicit file extensions` | Add `.js` to the import.                      |
| `… with --isolatedDeclarations`                       | Add the type to the exported value.           |
| `… when 'erasableSyntaxOnly' is enabled`              | Replace the `enum` or the parameter property. |
| `… comes from an index signature`                     | Use brackets: `obj['key']`.                   |
