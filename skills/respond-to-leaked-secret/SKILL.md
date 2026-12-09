---
name: respond-to-leaked-secret
description: Contain a secret that reached Git, a log or a browser bundle - have it revoked and replaced first, then remove it from the current files and add the ignore rules, checks and encryption that stop the next leak, without printing the secret and without rewriting shared history unasked. Use when a password, key or token may have been committed, pushed, logged or bundled, when gitleaks or GitHub secret scanning reports one, when a NEXT_PUBLIC_ or VITE_ variable holds a secret, or when the user audits a repository for exposed secrets.
license: MIT
compatibility: Optional - gitleaks, to scan for secrets.
metadata:
  author: famiglio
  standard: secrets
---

# Respond to Leaked Secret

Revoke a leaked secret first, then remove it and stop the next leak, as the secrets standard says. Rewriting history does not take back what was pushed.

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

1. **Find out which secret leaked and where:** a commit, a pushed branch, a log, a browser bundle or a variable such as `NEXT_PUBLIC_*` (SC-5). Ask the user when either is unclear. Never print the secret to find it (SC-4): name it by its key or its file.
2. **Tell the user to revoke and replace the secret now,** at its provider, and how (SC-8). This comes before any clean-up. If the secret is a key of `.env.keys`, anyone can decrypt the committed `.env` files: every secret in them must be replaced too, and the files encrypted again with the `encrypt-env-file` skill.
3. **Remove the secret from the current files,** and read it from the environment instead, with the `configure-runtime-settings` skill. Rename a variable that reaches the browser when it holds a secret (SC-5).
4. **Stop the next leak:**
   - Ignore the secret files in `.gitignore` (SC-1, RB-5):

     ```text
     .env
     .env.*
     !.env.example
     .env.keys
     *.pem
     *.key
     *.p12
     ```

     When the project commits encrypted `.env` files, keep them tracked and ignore only the keys and the local files.

   - Keep `.env.example` up to date, with every variable and no real value (SC-2).
   - Redact headers, cookies and passwords in the logger, and never log `process.env`, with the `add-structured-logs` skill (SC-6).
   - Use separate secrets for each environment, and short-lived OIDC credentials in CI instead of stored keys (SC-7, CI-13).
   - Encrypt the `.env` files that the project commits with the `encrypt-env-file` skill (SC-3).

5. **Ask before rewriting Git history or force-pushing** (SC-9, GC-6). Never do it without a person's approval, and only after the secret is revoked: the old value must already be useless.
6. **Check** that no key file or plain `.env` file is tracked, and scan with gitleaks when it is installed:

   ```sh
   git ls-files | grep -E '(^|/)\.env\.keys$|\.(pem|key|p12)$' && echo "Private key files are tracked." || echo "No key files."
   git ls-files | grep -E '(^|/)\.env($|\.)' | grep -vE '\.env\.example$' || echo "No .env files tracked."
   gitleaks git --redact
   ```

   Each tracked `.env` file holds only encrypted values: check them with the last step of the `encrypt-env-file` skill. `--redact` keeps the secrets out of the output.

7. **List for the user** what changed, and what they still must do by hand, such as revoking at the provider or approving a history rewrite.
