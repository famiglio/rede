# Publish to JSR

Read this to publish a TypeScript package to JSR.

[JSR](https://jsr.io/docs/publishing-packages) publishes TypeScript source, and generates the types and documentation from it. It refuses exports whose types it must infer from the code, the "slow types".

## Steps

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

   A function that returns an object without a declared type fails with `missing-explicit-return-type`. The library presets of `@famiglio/typescript-config` turn on `isolatedDeclarations`, which finds the same problems.

3. **Avoid what JSR cannot publish:** `declare global`, `declare module`, `export as namespace`, exports by destructuring, properties added to an object after it is created, and CommonJS.

4. **Use portable file names:** lowercase kebab-case, no `*`, `:`, or `?`.

5. **Configure the publish workflow and trusted publisher** before tagging (RL-11, CI-7). On `jsr.io`, link the GitHub repository in the package settings so JSR accepts GitHub OIDC tokens without storing a secret. Protect the `jsr` environment in GitHub with required reviewers (CI-14), and merge `.github/workflows/publish-jsr.yml` to `main`:

   ```yaml
   name: Publish to JSR

   on:
     push:
       tags: ['v*']

   permissions: {}

   jobs:
     publish:
       name: Publish to JSR
       runs-on: ubuntu-latest
       timeout-minutes: 10
       environment: jsr
       permissions:
         contents: read
         id-token: write
       steps:
         - uses: actions/checkout@<commit SHA> # vX.Y.Z
           with:
             persist-credentials: false
         - uses: pnpm/action-setup@<commit SHA> # vX.Y.Z
         - uses: actions/setup-node@<commit SHA> # vX.Y.Z
           with:
             node-version-file: .nvmrc
             cache: pnpm
         - run: pnpm install --frozen-lockfile
         - run: pnpm dlx jsr publish
   ```

   After the release pull request and publish workflow are merged, a person tags the release merge commit on `main` and approves the `jsr` environment (RL-9, RL-15).

## Verification

```bash
pnpm dlx jsr publish --dry-run
```

It ends with `Dry run complete`. Add `--allow-dirty` only to test uncommitted changes. Never publish without a person's approval (RL-15).
