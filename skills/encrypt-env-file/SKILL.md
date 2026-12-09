---
name: encrypt-env-file
description: Encrypt .env files with dotenvx so they can be committed, with one key pair for each environment, keep .env.keys out of Git, and decrypt the values only at run time - dotenvx set, encrypt and run, the private keys in CI, and the global Git filter that dotenvx protect installs. Use when the user adds, changes or commits an encrypted environment file, sets a value with dotenvx, runs a command with the values, or sets the private key of an environment in CI.
license: MIT
compatibility: Requires @dotenvx/dotenvx 2.
metadata:
  author: famiglio
  standard: secrets
---

# Encrypt Env File

Commit `.env` files only with every value encrypted, and keep the private keys out of Git, as the secrets standard says.

<!-- famiglio:requirements:start secrets -->
<!-- Copied from the secrets standard by `pnpm sync:skills`. Do not edit. -->

- **SC-1** (must not) Commit secrets or private keys: `.env` files with plain values, `.env.keys`, `*.pem`, `*.key`, `*.p12`, service account files or tokens.
- **SC-2** (must) Commit `.env.example`, with every variable and empty or fake values, and update it in the same change that adds, renames or removes a variable.
- **SC-3** (must) Commit an encrypted `.env` file only when every value is encrypted, with one key pair for each environment.
- **SC-4** (must not) Print decrypted values where the output is kept, including the transcript of an agent.
- **SC-5** (must not) Put secrets in variables that reach the browser: `NEXT_PUBLIC_*`, `VITE_*`, `PUBLIC_*` or `REACT_APP_*`.
- **SC-6** (must not) Log `process.env`, authorization headers, cookies or connection strings (LG-6).
- **SC-7** (must) Use separate secrets for each environment, and prefer short-lived OIDC credentials to long-lived keys (CI-13).
- **SC-11** (should) Turn on secret scanning and push protection, so that GitHub blocks a push that holds a secret. They are free on a public repository, and need GitHub Advanced Security on a private one.
- **SC-8** (must) When a secret was committed, pushed, logged or bundled, revoke and replace it at once, before any clean-up.
- **SC-9** (must not) Rewrite shared Git history or force-push to remove a secret without a person's approval (GC-6).
- **SC-10** (must) Ask before changing a person's global Git setup, as `dotenvx protect` does.

<!-- famiglio:requirements:end -->

## Steps

1. **Ignore the keys and the plain files first** (SC-1, RB-5). `.gitignore` holds:

   ```text
   .env.keys
   .env.local
   .env.*.local
   *.pem
   *.key
   ```

   Then check:

   ```sh
   git check-ignore .env.keys
   ```

   It prints `.env.keys`.

2. **Set each value through dotenvx,** so it is encrypted when written. The first call for a file creates its key pair, so each environment has its own (SC-3, SC-7):

   ```sh
   pnpm exec dotenvx set DATABASE_URL "postgresql://…"
   pnpm exec dotenvx set API_KEY "…" -f .env.production
   ```

   Ask the user to type secret values themselves: a value in a command of an agent stays in its transcript (SC-4). To encrypt a file written by hand, run `pnpm exec dotenvx encrypt -f <file>`.

3. **Never print decrypted values** (SC-4). Do not run `dotenvx get` or `dotenvx decrypt` where the output is kept, including the transcript of an agent.
4. **Update `.env.example`** with every variable and empty or fake values, in the same change (SC-2).
5. **Run with the values:**

   ```sh
   pnpm exec dotenvx run -f .env.production -- node dist/index.js
   ```

   In CI and on servers, set only the private key of that environment, such as `DOTENV_PRIVATE_KEY_PRODUCTION`, as a secret of its GitHub Environment (CI-14). People share `.env.keys` through a password manager, and never copy it into an image or a build artifact.

6. **Ask before running `dotenvx protect`,** or `dotenvx ext precommit`, which calls it (SC-10). It changes the person's global Git setup, not the project: it adds a required `dotenvx.protect` filter to `~/.gitconfig` and `.env*` patterns to `~/.config/git/attributes`. The filter holds the absolute path of the dotenvx that ran it, so run it from a global install, never from a temporary folder.
7. **Check** that no key is tracked, and that every tracked value is encrypted. The second command prints only file names, line numbers and keys, never values:

   ```sh
   git ls-files | grep -E '(^|/)\.env\.keys$' || echo "No .env.keys in Git."
   plain=$(git ls-files -z -- '.env*' '**/.env*' | grep -zvE '(\.example|\.env\.keys)$' | xargs -0 -r grep -nE '^[A-Za-z_][A-Za-z0-9_]*=' | grep -vE '^[^:]+:[0-9]+:(DOTENV_PUBLIC_KEY|[A-Za-z_][A-Za-z0-9_]*=["'\'']?encrypted:)' | cut -d= -f1 || true)
   if [ -n "$plain" ]; then printf '%s\n' "$plain"; else echo "Every value is encrypted."; fi
   ```

   Commit the encrypted files, such as `.env` and `.env.production`, with the `commit-change` skill.
