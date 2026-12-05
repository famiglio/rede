---
name: publishing-to-jsr
description: Make a TypeScript package publishable on JSR, alone or next to npm - jsr.json, explicit types instead of slow types, no global augmentation, pure ESM - and check it with a dry run. Use when adding jsr.json or deno.json, or when jsr publish reports slow types.
license: MIT
compatibility: Requires network access to run jsr publish --dry-run.
metadata:
  author: famiglio
  category: release
---

# Publishing to JSR

[JSR](https://jsr.io/docs/publishing-packages) publishes TypeScript source, and generates the types and documentation from it. It refuses exports whose types it must infer from the code, the "slow types".

## Procedure

1. **Add `jsr.json`,** next to `package.json`:

   ```json
   {
     "name": "@scope/package",
     "version": "1.0.0",
     "license": "MIT",
     "exports": "./src/index.ts"
   }
   ```

   Keep the version the same as in `package.json`. Without `license`, or a `LICENSE` file, the publish fails.

2. **Give the public API explicit types:**

   ```ts
   export interface Options {
     retries: number;
   }

   export function connect(url: string, options: Options): Promise<void> {
     // …
   }
   ```

   A function that returns an object without a declared type fails with `missing-explicit-return-type`. The `configuring-typescript` skill's library presets turn on `isolatedDeclarations`, which finds the same problems.

3. **Avoid what JSR cannot publish:** `declare global`, `declare module`, `export as namespace`, exports by destructuring, properties added to an object after it is created, and CommonJS.

4. **Use portable file names:** lowercase kebab-case, no `*`, `:`, or `?`.

## Verification

```bash
pnpm dlx jsr publish --dry-run
```

It ends with `Dry run complete`. Add `--allow-dirty` only to test uncommitted changes. Never publish without the user's approval.
