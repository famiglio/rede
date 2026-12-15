# Scripts conventions

How to write the files in `scripts/`, which automate the work on this repository. For the names in the `scripts` field of `package.json`, read [package.json conventions](packagejson-conventions.md). **Must** marks a rule, and **should** marks a rule that can have a justified exception.

The examples on this page use [`version-node.ts`](../scripts/version-node.ts), which keeps the Node.js version of the repository up to date.

## Language

Scripts must be written in TypeScript. Node.js runs them directly, without a build:

```sh
node scripts/version-node.ts
```

Node.js removes the types and runs the rest, so two limits apply:

- Use only syntax that disappears with the types. `enum`, `namespace` with code, and parameter properties do not work.
- Write the extension in relative imports: `./read-version.ts`, not `./read-version`.

Node.js does not check the types: run `pnpm lint:types` to check them.

## Names

- Name the file after what it does, with a verb first, in lowercase with `-` between words: `version-node.ts`.
- Name the test after the script: `version-node.test.ts`.

## Run a script

People must not need to know the path of a file. Each script has one `.script:<script-name>` entry in `package.json`, named after the file, and the public scripts call it:

```json
{
  ".script:version-node": "node scripts/version-node.ts",
  "version:node": "pnpm run .script:version-node",
  "version:update:node": "pnpm run .script:version-node --update"
}
```

## Check and change files

A script that can change files must follow the same rule as `lint` and `fmt`:

| Run with    | What it does                                                                             |
| ----------- | ---------------------------------------------------------------------------------------- |
| No argument | Only checks. Changes nothing, says what is wrong, and exits with 1 if it finds a problem |
| `--fix`     | Repairs what the check found, and says what it changed                                   |
| `--update`  | Moves to newer versions, and says what it changed                                        |

Choose `--fix` or `--update`, whichever says what the script does. The message of a failed check should name the command to run.

## Tests

Each script must have a test next to it:

```text
scripts/
  version-node.ts
  version-node.test.ts
```

Test both modes: that the check changes nothing, and that `--fix` or `--update` writes the right result. Use a temporary folder, never the files of the repository.

Write the tests with [Vitest](https://vitest.dev/), and import what you need from it, such as `import { expect, it } from 'vitest';`. Run them with `pnpm test`.

## Structure

Start from [`version-node.ts`](../scripts/version-node.ts) and [its test](../scripts/version-node.test.ts). The work is in exported functions. `main` reads the arguments and calls them, and the end of the file runs it:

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

`import.meta.main` is true only when Node.js runs the file directly. The test can then import the functions without running the script.

ESLint checks the file name, the `@file` comment and the JSDoc of each function.

## Add a script

1. Write `scripts/<script-name>.ts` and its test.
2. Add `.script:<script-name>` to `package.json`, then the public scripts that call it.
3. Run `pnpm lint+fmt:fix`, `pnpm lint:types` and `pnpm test`.
4. Add the public scripts to the table in [Set up a development environment](development-environment.md#scripts).
