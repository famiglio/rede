---
name: write-jsdoc
description: Write TypeScript JSDoc for source files and public exports - @file headers, plain descriptions, @param and @returns without types, @example, and escaped scoped package names - and check it with ESLint. Use when writing or reviewing comments on exported TypeScript code.
license: MIT
metadata:
  author: famiglio
  category: code
---

# Write JSDoc

Document the code you export, so people can read it in their editor.

## Procedure

1. **Start each source file with `@file`** (see the `writing-file-headers` guide for what to write in it), then document each export:

   ```ts
   /**
    * @file Helpers for network ports.
    */

   /**
    * Finds the first free port from a starting point.
    *
    * @param from - The first port to try.
    * @returns The free port, or `undefined` if all are taken.
    * @example
    * const port = findPort(3000);
    */
   export function findPort(from: number): number | undefined {
     // …
   }
   ```

2. **Start with a sentence** that says what the symbol does or is.

3. **Never repeat the types.** TypeScript already has them: write `@param from - …`, not `@param {number} from …`.

4. **Put scoped package names in backticks,** such as `` `@famiglio/eslint-plugin` ``. Otherwise `@famiglio` is read as a tag.

5. **Document interface members** that are exported, and the public methods of exported classes.

## Verification

```bash
pnpm exec eslint --no-warn-ignored .
```

With `@famiglio/eslint-plugin`, ESLint warns about a missing JSDoc comment or description and an unescaped package name. It does not check the `@file` header or repeated types: read the comments for those.
