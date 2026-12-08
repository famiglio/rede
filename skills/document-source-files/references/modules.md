# Write TypeScript Modules

Read this when the type check fails, or when you fix the imports and types of a file you document.

Write imports and types that compile with the project's strict settings and run in Node.js without a bundler. For the `tsconfig` files themselves, use the spellbook TypeScript skill.

## Steps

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

   - Built-ins with `node:` (JS-3).
   - Relative imports with `.js`, also from `.ts` files, under `NodeNext`. Projects that run `.ts` files directly use `.ts` (JS-2).
   - Types with `import type` (TS-3).
   - Exported functions with a return type (TS-4).

3. **Replace the syntax that `erasableSyntaxOnly` forbids** (TS-5):

   ```ts
   export const Color = { Red: 'red', Blue: 'blue' } as const;
   export type Color = (typeof Color)[keyof typeof Color];
   ```

4. **Leave optional properties out** instead of setting them to `undefined` (TS-6):

   ```ts
   const options: Options = timeout === undefined ? {} : { timeout };
   ```

5. **Never use CommonJS or `any`** (JS-1, TS-7).

## Verification

```bash
git grep -nE '\b(module\.exports|export[[:space:]]*=|require[[:space:]]*\()' -- '*.ts' '*.tsx' '*.mts' || echo "No CommonJS."
pnpm exec tsc -p tsconfig.json
```

The type check passes. If the package has no `tsconfig`, say so instead of claiming it passed.
