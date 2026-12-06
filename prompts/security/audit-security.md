---
description: Audit a repository for leaked secrets, risky dependencies, and weak GitHub Actions, then fix the approved findings.
skills:
  - manage-secrets
  - secure-dependencies
  - secure-github-actions
  - validate-input
---

# Audit security

Audit the security of this repository. Do not change files until I approve the findings.

Check:

1. Secrets in tracked files, in the Git history, in logs, and in browser bundles, with the `manage-secrets` skill.
2. The lock files, install scripts, release delays, and known vulnerabilities, with the `secure-dependencies` skill.
3. The permissions, pinned actions, and script injection in `.github/workflows/`, with the `secure-github-actions` skill.
4. Untrusted input at the edges of the system, with the `validate-input` skill.

Show me the findings in one table: risk, file, problem, fix. Then fix the ones that I approve, one commit for each.
