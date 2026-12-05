---
id: writing-typescript-modules
description: 'Write imports and types that work with modern Node.js.'
labels: [code, typescript]
---

# TypeScript modules

> Write imports and types that work with modern Node.js.

---

## Purpose

These conventions keep your code working with ES modules, and with tools that only remove the types.

## Prerequisites

- You have read your `tsconfig.json`, which decides which of these rules apply. See [TypeScript](./configuring-typescript.md).

## Dependencies

- TypeScript

---

## Import code

### Correct way

```ts
import fs from 'node:fs';
import { run } from './run.js';
import type { User } from './user.js';
```

The `.js` extension is correct in a `.ts` file: it names the file that exists after the build. Projects with a bundler often do not need it.

### Bad way

```ts
const fs = require('fs');
import { run } from './run';
import { User } from './user.js';
```

## Write types

### Correct way

```ts
type Color = 'red' | 'blue';
declare function parse(value: unknown): Color;
```

### Bad way

```ts
enum Color {
  Red,
  Blue,
}
declare function parse(value: any): Color;
```

---

## Examples

```ts
import { readFile } from 'node:fs/promises';

import { parseConfig } from './parse-config.js';
import type { Config } from './types.js';

export async function loadConfig(path: string): Promise<Config> {
  return parseConfig(await readFile(path, 'utf8'));
}
```

---

## Verification

```bash
pnpm exec tsc -p tsconfig.json --noEmit
```

## Troubleshooting

| Problem                                               | Solution                         |
| ----------------------------------------------------- | -------------------------------- |
| `Relative import paths need explicit file extensions` | Add `.js` to the import.         |
| `require is not defined`                              | Replace `require` with `import`. |

## Related

- [TypeScript](./configuring-typescript.md): Use strict settings, and separate checking, building, and testing.
- [Code comments with JSDoc](./writing-jsdoc.md): Document the code you export, so people can read it in their editor.
- [Publishing to JSR](./publishing-to-jsr.md): Write exports that JSR can publish without slow type checks.
