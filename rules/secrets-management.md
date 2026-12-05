---
description: Keep secrets out of Git, logs, and browser bundles, keep .env.example up to date, and rotate any secret that leaked.
trigger: always_on
---

# Secrets

## Rules

1. Never commit secrets or private keys: `.env`, `.env.keys`, `*.pem`, `*.key`, `*.p12`, service account files, or tokens. Commit `.env.example`, with empty or fake values. Commit encrypted `.env` files only when every value is encrypted and `.env.keys` stays out of Git.
2. Update `.env.example` in the same change when you add, rename, or remove a variable.
3. Check the required variables at startup. Name the missing key, never the value, and never fall back to a hard-coded secret.
4. Never put secrets in variables that reach the browser: `NEXT_PUBLIC_*`, `VITE_*`, `PUBLIC_*`, `REACT_APP_*`.
5. Never log `process.env`, authorization headers, cookies, or connection strings.
6. Use separate secrets for each environment. Prefer short-lived tokens, such as OIDC, to long-lived keys.
7. If a secret was committed or pushed, tell the user to revoke and replace it now. Removing it from the history is not enough.

Use `skills/secrets-management/SKILL.md` for the checks.
