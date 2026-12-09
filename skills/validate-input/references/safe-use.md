# Use Untrusted Data Safely

Read this to use checked data in a file path, a program, a database query or a webhook handler.

A schema checks the shape of a value. Joining it into a path, a command or a query can still let it escape: these steps keep it a value.

## Steps

1. **Keep paths inside their folder** (IV-6). Resolve the external path against a trusted folder, and reject any result outside it:

   ```ts
   import path from 'node:path';

   const base = path.resolve('uploads');

   export function safePath(name: string): string {
     const full = path.resolve(base, name);
     if (full !== base && !full.startsWith(base + path.sep)) {
       throw new Error(`Path outside the upload folder: ${name}`);
     }
     return full;
   }
   ```

2. **Run programs with an array of arguments** (IV-7), with `execFile` or `spawn`. Never pass an untrusted value through `exec` or `shell: true` (IV-8):

   ```ts
   import { execFile } from 'node:child_process';

   execFile('convert', [fileName, 'out.png']);
   ```

3. **Pass values as parameters of queries** (IV-7), never by joining strings:

   ```ts
   await db.query('SELECT * FROM users WHERE email = $1', [email]);
   ```

4. **Check webhook signatures before parsing** (IV-9), on the raw request bytes, with a constant-time comparison:

   ```ts
   import { createHmac, timingSafeEqual } from 'node:crypto';

   export function hasValidSignature(
     rawBody: Buffer,
     signature: string,
     secret: string,
   ): boolean {
     const expected = createHmac('sha256', secret).update(rawBody).digest();
     const received = Buffer.from(signature, 'hex');
     return (
       received.length === expected.length &&
       timingSafeEqual(received, expected)
     );
   }
   ```

   Read the body as bytes, not as parsed JSON: parsing and serializing again changes the bytes. Follow the provider's format for the signature header, such as a `sha256=` prefix or a timestamp. Parse the payload with a schema only after the check passes.

## Verification

```sh
git grep -nE '\bexec(Sync)?[[:space:]]*\(|shell[[:space:]]*:[[:space:]]*true' -- '*.ts' '*.tsx' '*.js' '*.mjs' || echo "No shell commands."
```

Review each match: no untrusted value reaches it. The tests send paths with `../` and webhooks with a wrong signature, and both are rejected.
