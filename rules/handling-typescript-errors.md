---
description: Handle TypeScript errors explicitly - throw Error objects, narrow unknown catch values, keep the cause, and never swallow errors.
trigger: glob
globs: '**/*.ts, **/*.tsx, **/*.mts, **/*.cts'
---

# Errors in TypeScript

## Rules

1. Throw `Error` objects, never strings, numbers, or plain objects.
2. Treat a caught value as `unknown`, and narrow it before use. Never type it as `any`.
3. When you wrap an error, keep the original: `new Error('Could not read the file', { cause: error })`.
4. Never leave a `catch` block empty. To ignore an expected error, such as `ENOENT`, check its code, rethrow every other error, and write why in a comment.
5. Return a discriminated union for outcomes the caller must handle, such as "not found". Throw for bugs and failures of the infrastructure.
6. In a CLI, catch the top-level rejection, write a clear message to `stderr`, and set `process.exitCode = 1` instead of calling `process.exit(1)`.

Use `skills/handling-typescript-errors/SKILL.md` for examples and the checks.
