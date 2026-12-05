---
name: writing-typescript-modules
description: Write TypeScript ES modules that work with modern Node.js and strict compiler options - .js extensions on relative imports, the node protocol for built-ins, import type, explicit types on exports, no enum or CommonJS. Use when writing or reviewing imports, exports, or types in TypeScript files.
license: MIT
metadata:
  author: famiglio
  category: code
---

# Writing TypeScript Modules

Write imports and types that compile with the project's strict settings and run in Node.js without a bundler. For the `tsconfig` files themselves, use the `configuring-typescript` skill.

## Procedure

1. **Read the project's `tsconfig`** first: `module`, `moduleResolution`, `verbatimModuleSyntax`, `isolatedDeclarations`, `erasableSyntaxOnly`, and `exactOptionalPropertyTypes` decide what is allowed.

2. **Write imports like this:**

   ```ts
   import { readFile } from 'node:fs/promises';

   import { parseConfig } from './parse-config.js';
   import type { Config } from './types.js';

   export async function loadConfig(path: string): Promise<Config> {
     return parseConfig(await readFile(path, 'utf8'));
   }
   ```

   - Built-ins with `node:`.
   - Relative imports with `.js`, also from `.ts` files, under `NodeNext`. Projects that run `.ts` files directly use `.ts`.
   - Types with `import type`.
   - Exported functions with a return type.

3. **Replace the syntax that `erasableSyntaxOnly` forbids:**

   ```ts
   export const Color = { Red: 'red', Blue: 'blue' } as const;
   export type Color = (typeof Color)[keyof typeof Color];
   ```

4. **Leave optional properties out** instead of setting them to `undefined`:

   ```ts
   const options: Options = timeout === undefined ? {} : { timeout };
   ```

5. **Never use CommonJS or `any`.**

## Verification

```bash
git grep -nE '\b(module\.exports|export[[:space:]]*=|require[[:space:]]*\()' -- '*.ts' '*.tsx' '*.mts' || echo "No CommonJS."
pnpm exec tsc -p tsconfig.json
```

The type check passes. If the package has no `tsconfig`, say so instead of claiming it passed.
