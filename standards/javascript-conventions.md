---
summary: JavaScript and TypeScript files are ES modules with clear comments and strict types, so that they run without a build and explain themselves.
---

# JavaScript conventions

These rules are for every JavaScript and TypeScript file that people write, configuration files and tests included. Node.js can then run the files without a build, and a reader understands a file before reading its code.

## Rules

### `documented-files`

A file **must** start with an `@file` comment that says what it is for.

**Why:** people know whether it is the right file without reading the code.

Good:

```ts
/**
 * @file Compares the Node.js version of `.nvmrc` with the latest release.
 */
```

Bad:

```ts
// version stuff
```

### `documented-functions`

Each function, class, interface and type that has a name **must** have a JSDoc comment that starts with a sentence about what it does or is.

**Why:** editors show this comment wherever the code is used.

Good:

```ts
/**
 * Reads the major of an exact version.
 *
 * @param version - A version, such as `26.15.0`.
 * @returns The major, or `undefined` for a range.
 */
function parseMajor(version: string): number | undefined {
  // ...
}
```

Bad:

```ts
/** parseMajor */
function parseMajor(version: string): number | undefined {
  // ...
}
```

### `no-history-comments`

A comment **must not** hold authors, dates, versions or a list of changes.

**Why:** Git records them, and a comment soon becomes wrong.

Good:

```ts
/**
 * @file Reads the settings of the theme.
 */
```

Bad:

```ts
/**
 * @file Reads the settings of the theme.
 * @author Ada
 * @version 1.2, fixed the colors
 */
```

### `no-repeated-types`

In TypeScript, a JSDoc comment **must not** repeat the types.

**Why:** the code already has them, and two copies can disagree.

Good:

```ts
/**
 * @param port - The first port to try.
 */
```

Bad:

```ts
/**
 * @param {number} port - The first port to try.
 */
```

### `es-modules`

A file **must** be an ES module. `require()` and `module.exports` are only for a `.cjs` or `.cts` file that a tool needs.

**Why:** ES modules work in Node.js, in browsers and in every modern tool.

Good:

```ts
import { parse } from 'yaml';

export function readSettings(): Settings {
  // ...
}
```

Bad:

```js
const { parse } = require('yaml');

module.exports = { readSettings };
```

### `import-extensions`

A relative import **must** have the extension of the file that runs: `.ts` when Node.js runs the TypeScript file, and `.js` when the project compiles it first.

**Why:** Node.js does not guess the extension, and stops with an error.

Good:

```ts
import { readVersion } from './read-version.ts';
```

Bad:

```ts
import { readVersion } from './read-version';
```

### `node-prefix`

The import of a module that is part of Node.js **must** have the `node:` prefix.

**Why:** it is clear that the module is not a package, and no package can take its place.

Good:

```ts
import { readFileSync } from 'node:fs';
```

Bad:

```ts
import { readFileSync } from 'fs';
```

### `removable-types`

TypeScript code **must** use only syntax that disappears with the types. `enum`, `namespace` with code, and parameter properties are not allowed.

**Why:** Node.js removes the types and runs the rest. It cannot run syntax that has to be translated.

Good:

```ts
const levels = { high: 2, low: 1 } as const;
```

Bad:

```ts
enum Level {
  Low = 1,
  High = 2,
}
```

### `explicit-export-types`

An exported function **must** have a return type.

**Why:** a change inside the function cannot change what other files receive without an error.

Good:

```ts
export function countFiles(folder: string): number {
  // ...
}
```

Bad:

```ts
export function countFiles(folder: string) {
  // ...
}
```

### `type-imports`

The import of a type **must** use `import type`, or `type` before its name.

**Why:** Node.js removes the import with the types. Otherwise it looks for a value that does not exist.

Good:

```ts
import type { Settings } from './settings.ts';
```

Bad:

```ts
import { Settings } from './settings.ts';
```

### `no-any`

TypeScript code **must not** use `any`. Use `unknown`, and check the value before you use it.

**Why:** `any` turns off the type checker for everything that the value touches.

Good:

```ts
function readName(value: unknown): string {
  return typeof value === 'string' ? value : '';
}
```

Bad:

```ts
function readName(value: any): string {
  return value.name;
}
```

## Exceptions

Generated files, such as build output, do not follow these rules.
