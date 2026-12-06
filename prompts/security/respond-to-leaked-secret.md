---
description: Contain a secret that reached Git, a log, or a bundle: revoke it first, then remove it and stop the next leak.
argument-hint: '<which secret> <where it leaked>'
skills:
  - manage-secrets
  - encrypt-env-file
---

# Respond to a leaked secret

A secret leaked: `<what secret, for example the npm token>`, in `<where: commit, log, bundle>`.

Follow the leak procedure of the `manage-secrets` skill:

1. Tell me how to revoke and replace the secret now, at its provider. Revoking comes before cleaning: the secret is public from the moment it leaked.
2. Remove the secret from the current files, and add the ignore rules and checks that stop the same leak.
3. If the project keeps secrets in `.env` files, encrypt them with the `encrypt-env-file` skill.
4. Ask me before you rewrite Git history or force-push.

When you finish, list what you changed, and what I still must do by hand.
