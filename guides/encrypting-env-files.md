---
id: encrypting-env-files
description: 'Encrypt `.env` files, so you can commit them and share them with your team.'
labels: [tooling, security]
---

# dotenvx

> Encrypt `.env` files, so you can commit them and share them with your team.

---

## Purpose

With [dotenvx](https://dotenvx.com/), a public key encrypts each file and a private key decrypts it. The private keys are in `.env.keys`, which never enters Git.

## Prerequisites

- `.env.keys` and `.env.local` are in `.gitignore`.

## Dependencies

- `@dotenvx/dotenvx` 2

---

## Share the files

### Correct way

Commit the encrypted `.env` files. Share the private keys through a password manager, and use different keys for each environment.

### Bad way

- Committing `.env.keys`. It decrypts everything.
- Editing an encrypted file by hand and committing it without encrypting it again.

## Use the values

### Correct way

On a server or in CI, set only the key for that environment, such as `DOTENV_PRIVATE_KEY_PRODUCTION`.

### Bad way

- Copying `.env.keys` into an image.
- Running `dotenvx get` where the output is logged.

## Protect your commits

### Correct way

Run `dotenvx protect` once on your computer, from a global install of dotenvx. It sets up Git so that `git add` refuses a `.env` file with plain values, in all your repositories.

### Bad way

Running it from a project's `node_modules` or a temporary folder. The Git filter keeps that path, and every `git add` of a `.env` file fails when the folder is gone.

---

## Examples

```bash
pnpm exec dotenvx set API_KEY "value" -f .env.production
pnpm exec dotenvx encrypt -f .env.production
pnpm exec dotenvx run -f .env.production -- node dist/index.js
```

---

## Verification

```bash
git check-ignore .env.keys
```

It prints `.env.keys`.

## Troubleshooting

| Problem                                                  | Solution                                                                                     |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| The values are still encrypted when the application runs | Start it with `dotenvx run`, and set the private key.                                        |
| `.env.keys` is in Git                                    | Remove it from Git, then replace the keys and every secret they protect.                     |
| `clean filter 'dotenvx.protect' failed`                  | The `.env` file has plain values: encrypt it. If dotenvx moved, run `dotenvx protect` again. |

## Related

- [Secrets](./managing-secrets.md): Keep passwords, keys, and tokens out of Git, logs, and the browser.
- [Application configuration](./configuring-twelve-factor-apps.md): Keep settings that change between environments outside the code.
