# Scripts conventions

How rede applies the [scripts standard](../standards/scripts-conventions.md), which has the rules for the files in `scripts/`. This page has only what is specific to this repository.

## Language

Node.js removes the types and runs the rest, so two limits apply:

- Use only syntax that disappears with the types. `enum`, `namespace` with code, and parameter properties do not work.
- Write the extension in relative imports: `./read-version.ts`, not `./read-version`.

Node.js does not check the types: run `pnpm lint:types` to check them.

## Structure

Start from [`update-node-version.ts`](../scripts/update-node-version.ts) and [its test](../scripts/update-node-version.test.ts). The work is in exported functions. `main` reads the arguments and calls them, and the end of the file runs it:

```ts
if (import.meta.main) {
  try {
    await main();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
```

The message of a failed check should name the command that fixes the problem.

ESLint checks the file name, the `@file` comment and the JSDoc of each function.

## Tests

Write the tests with [Vitest](https://vitest.dev/), and import what you need from it, such as `import { expect, it } from 'vitest';`. Test that the check changes nothing, and that `--fix` or `--update` writes the right result, in a temporary folder. Run them with `pnpm test`.

## Add a script

1. Write `scripts/<script-name>.ts` and its test.
2. Add `.script:<script-name>` to `package.json`, then the public scripts that call it. [package.json conventions](packagejson-conventions.md) says how.
3. Run `pnpm lint+fmt:fix`, `pnpm lint:types` and `pnpm test`.
4. Add the public scripts to the table in [Set up a development environment](development-environment.md#scripts).
