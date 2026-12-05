---
id: handling-typescript-errors
description: 'Handle errors without losing their original cause.'
labels: [code, typescript, errors]
---

# Errors in TypeScript

> Handle errors without losing their original cause.

---

## Purpose

When an error keeps its cause, you can find out what went wrong.

## Prerequisites

- You know how `try` and `catch` work.

## Dependencies

- TypeScript

---

## Throw errors

### Correct way

```ts
throw new Error(`Could not load ${path}`, { cause: error });
```

Throw when something is broken. When a failure is a normal outcome, such as a declined card, return it as a result.

### Bad way

```ts
throw 'Could not load the file';
```

A string has no stack trace and no cause.

## Catch errors

### Correct way

Treat a caught value as `unknown`, and check it. If you expect one error, handle that one and throw the others again.

### Bad way

```ts
try {
  await save();
} catch {}
```

## Stop a command-line tool

### Correct way

Print a clear message to `stderr`, and set `process.exitCode = 1`.

### Bad way

Calling `process.exit(1)`, which can stop the program before it finishes writing.

---

## Examples

```ts
async function readOptional(path: string): Promise<string | undefined> {
  try {
    return await readFile(path, 'utf8');
  } catch (error) {
    // A missing file is fine.
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      return undefined;
    }
    throw new Error(`Could not read ${path}`, { cause: error });
  }
}
```

---

## Verification

```bash
git grep -nE 'catch *(\([^)]*\))? *\{ *\}' -- '*.ts'
```

The command finds no empty `catch` blocks.

## Troubleshooting

| Problem                                             | Solution                                      |
| --------------------------------------------------- | --------------------------------------------- |
| TypeScript says that the error is of type `unknown` | Check it first with `error instanceof Error`. |
| The log does not show the original error            | Pass it as `{ cause: error }`.                |

## Related

- [API errors](./handling-api-errors.md): Return every API error in the same format.
- [Logging](./writing-structured-logs.md): Write logs as JSON, so you can search and filter them.
- [TypeScript](./configuring-typescript.md): Use strict settings, and separate checking, building, and testing.
