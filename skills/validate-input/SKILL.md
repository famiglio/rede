---
name: validate-input
description: Check untrusted data once, where it enters the system - strict runtime schemas such as Zod instead of casts, unknown fields rejected, size limits, 422 Problem Details, paths kept inside their folder, parameterized queries, execFile instead of shell commands, and webhook signatures checked before parsing. Use when the user writes or reviews code that reads requests, query or path parameters, headers, cookies, webhooks, environment variables, command-line flags, configuration files, uploads or queue messages, or when the code casts the result of JSON.parse, calls exec or runs a shell.
license: MIT
compatibility: The examples use Zod 4 and Node.js.
metadata:
  author: famiglio
  standard: input-validation
---

# Validate Input

Check data once, where it enters the system, so the rest of the code can trust it, as the input-validation standard says.

<!-- famiglio:requirements:start input-validation -->
<!-- Copied from the input-validation standard by `pnpm sync:skills`. Do not edit. -->

- **IV-1** (must) Parse external data with a strict runtime schema. Never cast it.
- **IV-2** (must) Reject unknown fields at APIs and in configuration files, with strict objects or `additionalProperties: false`.
- **IV-3** (must) Validate every input: request bodies, query and path parameters, headers, cookies, webhooks, environment variables, command-line flags, configuration files, files from users and queue messages.
- **IV-4** (must) Limit the size of bodies, strings, arrays, uploads and pages before processing them.
- **IV-5** (should) Return validation errors as `422` Problem Details (EH-8, EH-9).
- **IV-6** (must) Resolve external paths against a trusted folder, and reject any result outside it.
- **IV-7** (must) Use parameterized queries, and run programs with `execFile` or `spawn` and an array of arguments.
- **IV-8** (must not) Run untrusted values through `exec` or `shell: true`.
- **IV-9** (must) Check webhook signatures on the raw request bytes, with a constant-time comparison, before parsing the payload.

<!-- famiglio:requirements:end -->

## Steps

1. **List the boundaries** of the code (IV-3): HTTP handlers and their parameters, headers and cookies, webhooks, command-line flags, environment variables, configuration files, files from users and queue messages. Read which schema library the project uses, and use it everywhere; propose Zod when there is none.
2. **Find the casts and the shell commands:**

   ```sh
   git grep -nE 'JSON\.parse\([^)]*\)[[:space:]]+as[[:space:]]' -- '*.ts' '*.tsx' '*.mts' '*.cts' || echo "No cast JSON.parse."
   git grep -nE '\bexec(Sync)?[[:space:]]*\(|shell[[:space:]]*:[[:space:]]*true' -- '*.ts' '*.tsx' '*.js' '*.mjs' || echo "No shell commands."
   ```

   Then read each boundary of step 1. Show the user the findings, ranked by risk, before changing code.

3. **Parse each input with a strict schema,** never a cast (IV-1), and reject unknown fields (IV-2):

   ```ts
   import { z } from 'zod';

   const uploadSchema = z.strictObject({
     fileName: z
       .string()
       .max(100)
       .regex(/^[a-z0-9][a-z0-9-]*\.png$/),
   });

   const { fileName } = uploadSchema.parse(input);
   ```

   `strictObject` rejects fields such as `admin: true`. Check environment variables at startup, with the `configure-runtime-settings` skill.

4. **Limit sizes before processing** (IV-4): `.max()` on strings and arrays in the schema, and the body size, the upload size and the largest page in the framework.
5. **Return validation errors as `422` Problem Details** (IV-5), from the error handler of the `harden-error-handling` skill.
6. **Use the data safely** with [references/safe-use.md](references/safe-use.md): keep paths inside their folder (IV-6), pass values as parameters of queries and programs (IV-7, IV-8), and check webhook signatures on the raw bytes before parsing (IV-9).
7. **Test each boundary** through the public API (TT-1), with the `add-tests` skill: wrong types, unknown fields, oversized values, paths with `../` and a webhook with a wrong signature are rejected.
8. **Check** the result. Run the searches of step 2 again and review each match, then:

   ```sh
   pnpm lint:check
   pnpm test
   ```

## References

| File                                  | Read it to                                                            |
| ------------------------------------- | --------------------------------------------------------------------- |
| [safe-use.md](references/safe-use.md) | Keep paths in their folder, run programs and queries, check webhooks. |
