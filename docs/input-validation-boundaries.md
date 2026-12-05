---
id: input-validation-boundaries
description: 'Check data when it enters your system, so the rest of the code can trust it.'
labels: [security]
---

# Input validation

> Check data when it enters your system, so the rest of the code can trust it.

---

## Purpose

Data from a user, another service, a file, or a command-line option can be wrong or hostile.

## Prerequisites

- You know where data enters your system.

## Dependencies

- A schema library, such as [Zod](https://zod.dev/)

---

## Check the data

### Correct way

```ts
const user = userSchema.parse(JSON.parse(body));
```

Reject fields you do not expect. Set limits on the size of requests, text, lists, and uploads.

### Bad way

```ts
const user = JSON.parse(body) as User;
```

This only tells TypeScript that the data is correct. Someone could also send `"isAdmin": true`.

## Use the data safely

### Correct way

- Pass values to the database as query parameters, and to commands as a list.
- Resolve a file path, then check that it is still inside the folder you allow.
- Verify a webhook's signature before you read the content.

### Bad way

```ts
exec(`convert ${fileName} out.png`);
```

---

## Examples

```ts
import { execFile } from 'node:child_process';

import { z } from 'zod';

const uploadSchema = z.strictObject({
  fileName: z
    .string()
    .regex(/^[a-z0-9][a-z0-9-]*\.png$/)
    .max(100),
});

const { fileName } = uploadSchema.parse(input);
execFile('convert', [fileName, 'out.png']);
```

---

## Verification

Write tests with bad input: wrong types, extra fields, very large values, and paths such as `../../secret`. Each one must be rejected.

## Troubleshooting

| Problem                                | Solution                                                                   |
| -------------------------------------- | -------------------------------------------------------------------------- |
| Valid data is rejected after an update | A client sends a new field. Add it to the schema if you want to accept it. |
| A webhook's signature never matches    | Check it against the original bytes, before you parse the JSON.            |

## Related

- [API errors](./api-error-handling.md): Return every API error in the same format.
- [Secrets](./secrets-management.md): Keep passwords, keys, and tokens out of Git, logs, and the browser.
- [Application configuration](./configuration-12factor.md): Keep settings that change between environments outside the code.
