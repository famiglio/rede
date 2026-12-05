---
id: managing-secrets
description: 'Keep passwords, keys, and tokens out of Git, logs, and the browser.'
labels: [security, secrets]
---

# Secrets

> Keep passwords, keys, and tokens out of Git, logs, and the browser.

---

## Purpose

A secret that reaches one of those places is no longer secret.

## Prerequisites

- You know which settings are secrets.

## Dependencies

- Optional: [Gitleaks](https://github.com/gitleaks/gitleaks), which looks for secrets in a repository
- Optional: [dotenvx](./encrypting-env-files.md), which encrypts `.env` files

---

## Store secrets

### Correct way

- Add `.env` files to `.gitignore`.
- Commit an `.env.example` with fake values, and keep it up to date.
- Use different secrets for each environment.

### Bad way

- A password in the code, even for a short time.
- A secret in a variable that starts with `NEXT_PUBLIC_`, `VITE_`, `PUBLIC_`, or `REACT_APP_`. The browser can read those.
- Printing environment variables, cookies, or connection strings in logs.

## React to a leak

### Correct way

1. Revoke the secret and create a new one **immediately**.
2. Update the services that use it.
3. Clean up the Git history afterward, if you want to.

### Bad way

Deleting the secret in a new commit and continuing to use it. It is still in the history, and someone may have a copy.

---

## Examples

`.gitignore`:

```text
.env
.env.*
!.env.example
```

`.env.example`:

```text
DATABASE_URL=postgresql://user:password@localhost:5432/app
API_KEY=
```

---

## Verification

```bash
git ls-files | grep -E '\.env|\.pem$|\.key$'
gitleaks detect --redact
```

The first command lists only example files and encrypted ones. The second finds no leaks.

## Troubleshooting

| Problem                                    | Solution                                              |
| ------------------------------------------ | ----------------------------------------------------- |
| `.env` is already in Git                   | Replace its secrets, then run `git rm --cached .env`. |
| The application works only on your machine | Compare your `.env` with `.env.example`.              |

## Related

- [dotenvx](./encrypting-env-files.md): Encrypt `.env` files, so you can commit them and share them with your team.
- [Application configuration](./configuring-twelve-factor-apps.md): Keep settings that change between environments outside the code.
- [GitHub Actions security](./securing-github-actions.md): Give workflows only the access they need.
