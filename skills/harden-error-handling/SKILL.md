---
name: harden-error-handling
description: Find and fix lost, swallowed or leaked errors - thrown strings, caught values used without narrowing, wraps without a cause, empty catch blocks, command-line tools that call process.exit, and HTTP API errors outside RFC 9457 Problem Details or with internal details - one tested commit at a time. Use when the user writes or reviews try/catch, throw, error classes or the error handler of an HTTP API, asks to harden the error handling of a module, or when an API returns 200 for an error, a stack trace, or its framework's error page.
license: MIT
compatibility: Requires TypeScript with the ES2022 lib or later, for the cause of an Error.
metadata:
  author: famiglio
  standard: error-handling
---

# Harden Error Handling

Make every error say what failed and why, handle only the errors the code expects, and keep internal details out of API responses, as the error-handling standard says.

<!-- famiglio:requirements:start error-handling -->
<!-- Copied from the error-handling standard by `pnpm sync:skills`. Do not edit. -->

- **EH-1** (must) Throw `Error` objects or subclasses, never strings, numbers or plain objects.
- **EH-2** (must) Treat a caught value as `unknown`, and narrow it before use.
- **EH-3** (must) Keep the original when wrapping an error: `new Error('Could not read the file', { cause: error })`.
- **EH-4** (must not) Leave a `catch` block empty. To ignore an expected error, check its code, rethrow every other error, and write why in a comment.
- **EH-5** (should) Return a discriminated union for outcomes that the caller must handle, and throw for bugs and failures of the infrastructure.
- **EH-6** (must) In a command-line tool, catch the top-level error, write a clear message to `stderr`, and set `process.exitCode = 1` instead of calling `process.exit(1)`.
- **EH-7** (must) Log an error once, where it is handled, with its cause (LG-8).
- **EH-8** (must) Return every `4xx` and `5xx` JSON error with `Content-Type: application/problem+json` and the fields `type`, `title` and `status`, from one error handler, with one more for unknown routes.
- **EH-9** (must) Use the accurate status code, such as `400` for a malformed request, `404` for not found or hidden, `409` for a conflict, `422` for invalid data, and `429` with `Retry-After` for too many requests.
- **EH-10** (must not) Return `200 OK` for an error, such as `{ "success": false }`.
- **EH-11** (must not) Put stack traces, SQL, file paths, constraint names or credentials in a response. Return a trace ID, and keep the details in the logs under that ID.
- **EH-12** (must) Keep each published `type` URI stable: changing one is a breaking change (RL-3).

<!-- famiglio:requirements:end -->

## Steps

1. **Read the module:** what it calls, what calls it, and whether it serves an HTTP API.
2. **Find the problems:**

   ```sh
   git grep -nE 'catch[[:space:]]*(\([^)]*\))?[[:space:]]*\{[[:space:]]*\}' -- '*.ts' '*.tsx' '*.mts' '*.cts' || echo "No empty catch."
   git grep -nE "throw[[:space:]]+['\"\`]" -- '*.ts' '*.tsx' '*.mts' '*.cts' || echo "No thrown strings."
   git grep -nE 'catch[[:space:]]*\([[:alnum:]_]+:[[:space:]]*any' -- '*.ts' '*.tsx' '*.mts' '*.cts' || echo "No any in catch."
   git grep -nE 'process\.exit\(' -- '*.ts' '*.mts' '*.cts' || echo "No process.exit."
   ```

   Then read every `catch`, `throw` and error handler. Look also for errors without a cause (EH-3), errors logged twice or not at all (EH-7), and expected outcomes, such as "not found", thrown instead of returned (EH-5).

3. **Show the user the findings, ranked by risk,** before changing code.
4. **Fix them one commit at a time, with a test of each fix** through the public API (TT-1):

   | Problem                                           | Follow                                               |
   | ------------------------------------------------- | ---------------------------------------------------- |
   | Throwing, catching and wrapping (EH-1 – EH-6)     | [references/typescript.md](references/typescript.md) |
   | The error responses of an HTTP API (EH-8 – EH-12) | [references/api.md](references/api.md)               |
   | Logging the error once, with its cause (EH-7)     | the `add-structured-logs` skill                      |
   | Untrusted data that reaches the code              | the `validate-input` skill                           |

5. **Treat each published `type` URI as part of the API** (EH-12). Changing one is a breaking change: mark the commit with `!` (CM-7).
6. **Check** the result. Run the commands of step 2 again, then the checks and the tests:

   ```sh
   pnpm lint:check
   pnpm test
   ```

   For an API, an unknown route returns Problem Details:

   ```sh
   curl -sS -i http://localhost:3000/does-not-exist | grep -i '^content-type'
   ```

   It prints `application/problem+json`, and the tests show that a `500` response holds no stack trace or SQL (EH-11).

## References

| File                                      | Read it to                                                 |
| ----------------------------------------- | ---------------------------------------------------------- |
| [typescript.md](references/typescript.md) | Throw, catch and wrap errors in TypeScript, and end a CLI. |
| [api.md](references/api.md)               | Return the errors of an HTTP API as Problem Details.       |
