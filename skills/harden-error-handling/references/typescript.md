# Handle Errors in TypeScript

Read this to fix how TypeScript code throws, catches and wraps errors.

The message of an error says what failed; its cause says why.

## Steps

1. **Throw `Error` objects** or subclasses, never strings, numbers or plain objects (EH-1). Only an `Error` has a stack.

2. **Narrow the caught value,** which is `unknown` (EH-2), and **keep the original as `cause`** when wrapping it (EH-3):

   ```ts
   import { readFile } from 'node:fs/promises';

   export async function readOptional(
     path: string,
   ): Promise<string | undefined> {
     try {
       return await readFile(path, 'utf8');
     } catch (error) {
       // A missing file is fine: the caller uses the defaults.
       if (
         error instanceof Error &&
         'code' in error &&
         error.code === 'ENOENT'
       ) {
         return undefined;
       }
       throw new Error(`Could not read ${path}`, { cause: error });
     }
   }
   ```

   - The expected error is handled, with the reason in a comment.
   - Every other error is rethrown, with the original as `cause`.

3. **Never leave a `catch` block empty** (EH-4). To ignore an error, check its code, rethrow every other error, and write why in a comment, as in step 2.

4. **Return a discriminated union for outcomes the caller must handle** (EH-5):

   ```ts
   type FindUserResult =
     { ok: true; user: User } | { ok: false; reason: 'not-found' };
   ```

   Throw for bugs and for failures of the infrastructure, such as a lost connection.

5. **End a command-line tool cleanly** (EH-6):

   ```ts
   main().catch((error: unknown) => {
     console.error(error instanceof Error ? error.message : String(error));
     process.exitCode = 1;
   });
   ```

   `process.exitCode` lets pending output finish; `process.exit(1)` can cut it.

6. **Log the error once,** where it is handled, with its cause (EH-7). A function that rethrows does not log.

## Verification

```sh
git grep -nE 'catch[[:space:]]*(\([^)]*\))?[[:space:]]*\{[[:space:]]*\}' -- '*.ts' '*.tsx' '*.mts' '*.cts' || echo "No empty catch."
git grep -nE "throw[[:space:]]+['\"\`]" -- '*.ts' '*.tsx' '*.mts' '*.cts' || echo "No thrown strings."
pnpm lint:types
```

Both searches find nothing, and the type check passes.
