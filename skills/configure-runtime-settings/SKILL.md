---
name: configure-runtime-settings
description: Keep runtime configuration out of the build, following the Twelve-Factor App - one module that reads process.env, parses and validates every value at startup and exports a frozen, typed object, defaults only for harmless settings, flags parsed into booleans and numbers, startup errors that name the key and never print a secret, and every variable in .env.example. Use when the user adds or renames a setting or an environment variable, reviews how an app reads process.env, branches on NODE_ENV or the name of the environment, or an app fails long after startup because a variable is missing.
license: MIT
compatibility: The schema example uses Zod 4 and Node.js.
metadata:
  author: famiglio
  standard: runtime-configuration
---

# Configure Runtime Settings

Read, check and freeze every environment variable in one module at startup, so the same build runs everywhere and a missing value stops the app at once, as the runtime-configuration standard says.

<!-- famiglio:requirements:start runtime-configuration -->
<!-- Copied from the runtime-configuration standard by `pnpm sync:skills`. Do not edit. -->

- **RC-1** (must) Build once, and configure each environment with environment variables. Never put environment-specific URLs or flags in the build.
- **RC-2** (must not) Branch on the name of the environment, such as `if (env === 'production')`. Add a setting for the behavior instead.
- **RC-3** (must) Read `process.env` in one configuration module, parse and validate the values at startup (IV-1), and export a frozen, typed object.
- **RC-4** (must) Stop at startup when a value is missing or malformed, with a message that names the key and the problem, never the value of a secret.
- **RC-5** (must not) Give a secret a default. Defaults are fine for harmless settings, such as `PORT=3000` or `LOG_LEVEL=info`.
- **RC-6** (must) Parse flags into numbers and booleans, not strings such as `"yes"`.
- **RC-7** (must) Document every variable in `.env.example`, without real values (SC-2).

<!-- famiglio:requirements:end -->

## Steps

1. **Find where the code reads the environment** and branches on its name:

   ```sh
   git grep -nE 'process\.env|import\.meta\.env' -- '*.ts' '*.tsx' '*.js' '*.mjs' ':!tests/' ':!*.test.*'
   git grep -nE "(NODE_ENV|APP_ENV|ENVIRONMENT)[^=]*===?[[:space:]]*['\"]" -- '*.ts' '*.tsx' '*.js' '*.mjs' || echo "No branches on the environment."
   ```

   Look also for environment-specific URLs or flags written in the code or the build (RC-1). Show the user the findings before changing code.

2. **Write one configuration module,** such as `src/config.ts`, that reads `process.env`, validates every value at startup and exports a frozen, typed object (RC-3, IV-1). With the schema library of the project:

   ```ts
   import { z } from 'zod';

   const schema = z.object({
     PORT: z.coerce.number().int().positive().default(3000),
     LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
     DATABASE_URL: z.url(),
     SEND_EMAILS: z.stringbool().default(false),
   });

   const result = schema.safeParse(process.env);
   if (!result.success) {
     const problems = result.error.issues.map(
       (issue) => `${issue.path.join('.')}: ${issue.message}`,
     );
     throw new Error(`Invalid configuration:\n${problems.join('\n')}`);
   }

   /** The settings of the server, read once at startup. */
   export const config: Readonly<z.infer<typeof schema>> = Object.freeze(
     result.data,
   );
   ```

   For two or three values, plain checks are enough, as in the example of the standard.

3. **Stop at startup on a missing or malformed value** (RC-4). The message names the key and the problem, never the value of a secret: the example lists paths and messages, not the input.
4. **Give defaults only to harmless settings,** such as the port or the log level (RC-5). A secret has no default: without it, the app stops.
5. **Parse flags into booleans and numbers** (RC-6), as `z.stringbool()` and `z.coerce.number()` do, never compare strings such as `"yes"` in the code.
6. **Replace each other read of the environment** with an import of `config`, and **each branch on the environment's name** with a setting for the behavior (RC-2).
7. **Document every variable** in `.env.example`, with empty or fake values, in the same change (RC-7, SC-2). Keep secrets out of Git with the `encrypt-env-file` skill.
8. **Test the module** with the `add-tests` skill: set the variables before importing it, restore them after each test (TT-3), and check that a missing required key stops it with a message that names the key and holds no secret.
9. **Check** the result. Run the searches of step 1 again: every read of the environment is in the configuration module. Then:

   ```sh
   pnpm lint:check
   pnpm test
   ```
