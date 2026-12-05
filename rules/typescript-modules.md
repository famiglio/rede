---
description: Write TypeScript as ES modules that match the project's compiler options - .js extensions in relative imports, node: built-ins, import type, and explicit types on exports.
trigger: glob
globs: '**/*.ts, **/*.tsx, **/*.mts, **/*.cts'
---

# TypeScript Modules

## Rules

1. Write ES modules. Never use `require()`, `module.exports`, `export =`, or `import x = require()`, except in a documented `.cts` file.
2. With `NodeNext`, end relative imports in `.js`: `import { parse } from './parse.js'`.
3. Import Node.js built-ins with the `node:` prefix: `node:fs/promises`, `node:path`.
4. Import packages by their name, as listed in `package.json`. Never import from a URL, `npm:`, or `jsr:` in source files.
5. Import types with `import type`, or an inline `type`.
6. With `isolatedDeclarations`, give every export an explicit type, including return types.
7. With `erasableSyntaxOnly`, use union types and `as const` objects instead of `enum`, `namespace`, and parameter properties.
8. With `exactOptionalPropertyTypes`, leave an optional property out instead of setting it to `undefined`.
9. Never use `any`. Use `unknown` and narrow it.
10. Follow the project's `tsconfig`. Never change compiler options outside the task.

Use the `writing-typescript-modules` and `configuring-typescript` skills for the details.
