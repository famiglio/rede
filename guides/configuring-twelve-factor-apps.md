---
id: configuring-twelve-factor-apps
description: 'Keep settings that change between environments outside the code.'
labels: [code]
---

# Application configuration

> Keep settings that change between environments outside the code.

---

## Purpose

You can then run the same build everywhere. The idea comes from [The Twelve-Factor App](https://12factor.net/config).

## Prerequisites

- You know which settings differ between your environments.

## Dependencies

- None. A schema library such as [Zod](https://zod.dev/) helps when you have many settings.

---

## Read the settings

### Correct way

Read the environment variables in one file. Check them when the application starts, and stop with a clear message if one is wrong.

### Bad way

- Reading `process.env` all over the code.
- Finding out that a setting is missing when a user needs it.

## Choose the defaults

### Correct way

Use defaults only for harmless settings, such as a port.

### Bad way

- A default password.
- `if (env === 'production')`. Use a setting that names the behavior you want.
- URLs built into the compiled code.

---

## Examples

```ts
export interface Config {
  readonly port: number;
  readonly databaseUrl: string;
}

const port = Number(process.env['PORT'] ?? '3000');
if (!Number.isInteger(port)) throw new Error('PORT must be a whole number');

const databaseUrl = process.env['DATABASE_URL'];
if (!databaseUrl) throw new Error('DATABASE_URL is missing');

export const config: Config = Object.freeze({ port, databaseUrl });
```

---

## Verification

```bash
git grep -n 'process\.env' -- '*.ts' '*.js'
```

Only the configuration file reads the environment.

## Troubleshooting

| Problem                                         | Solution                                                         |
| ----------------------------------------------- | ---------------------------------------------------------------- |
| A variable is missing in production             | Set it on the server, not in a local `.env` file.                |
| A setting with the value `false` counts as true | Environment variables are text. Compare the value with `'true'`. |

## Related

- [Secrets](./managing-secrets.md): Keep passwords, keys, and tokens out of Git, logs, and the browser.
- [dotenvx](./encrypting-env-files.md): Encrypt `.env` files, so you can commit them and share them with your team.
- [Input validation](./validating-input.md): Check data when it enters your system, so the rest of the code can trust it.
