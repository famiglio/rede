---
summary: The scripts of a repository are tested TypeScript files that only check by default, so that anyone can run them without risk.
---

# Scripts conventions

The files in `scripts/` automate the work on a repository. They follow the same rules as the rest of the code, because people trust them to change their files. These rules are for Node.js projects.

## Rules

### `typescript-files`

A script **must** be a TypeScript file that Node.js runs directly, without a build.

**Why:** types catch mistakes before the script changes any file, and there is no build to forget.

Good:

```sh
node scripts/node-version.ts
```

Bad:

```sh
tsc scripts/node-version.ts && node scripts/node-version.js
```

### `package-json-entry`

A script **must** have one `.script:<script-name>` entry in `package.json`, and the public scripts must call that entry.

**Why:** people never need to know the path of the file, and it can move without breaking their commands.

Good:

```json
{
  ".script:node-version": "node scripts/node-version.ts",
  "version:node:check": "pnpm run .script:node-version"
}
```

Bad: documentation that tells people to run `node scripts/node-version.ts`.

### `check-without-flags`

A script without flags **must** only check, and exit with 1 when it finds a problem. It changes files only with `--fix`, to repair them, or `--update`, to move to newer versions.

**Why:** running it to see what it does is always safe, and CI can use it as a check.

Good:

```sh
node scripts/node-version.ts          # only checks
node scripts/node-version.ts --update # changes the files
```

Bad:

```sh
node scripts/node-version.ts --dry-run # changes the files without the flag
```

### `test-next-to-script`

A script **must** have a test next to it, with the same name and `.test.ts`. The test must not change the files of the repository.

**Why:** a script with a bug can damage many files at once.

Good:

```text
scripts/node-version.ts
scripts/node-version.test.ts
```

Bad:

```text
scripts/node-version.ts
tests/node.ts
```

### `safe-import`

Importing a script **must not** run it.

**Why:** the test imports its functions, and must not start the real work.

Good:

```ts
export async function main(): Promise<void> {
  // ...
}

if (import.meta.main) {
  await main();
}
```

Bad:

```ts
export async function main(): Promise<void> {
  // ...
}

await main();
```
