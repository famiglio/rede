---
name: securing-github-actions
description: Harden GitHub Actions workflows against tampered actions, over-privileged tokens, script injection, and leaked secrets. Covers permissions, SHA pinning, checkout credentials, env-passed untrusted input, pull_request_target, OIDC, and environments, with a script that checks them. Use when writing or reviewing any workflow or composite action.
license: MIT
compatibility: Optional - actionlint and zizmor.
metadata:
  author: famiglio
  category: security
---

# Securing GitHub Actions

A workflow can read the code and the secrets of the repository, so a mistake in it can expose both.

## Procedure

1. **Start with read-only permissions** at the top of the workflow, and grant more only to the job that needs it:

   ```yaml
   permissions:
     contents: read

   jobs:
     release:
       permissions:
         contents: write
         id-token: write
   ```

2. **Pin every action to a full commit SHA**, with the version in a comment. A tag such as `@v7` can be moved to other code. Renovate updates the SHA and the comment together.

3. **Do not keep the token after checkout:**

   ```yaml
   - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
     with:
       persist-credentials: false
   ```

4. **Pass text from users through `env:`.** A pull request title, a branch name, or an issue body can hold shell commands:

   ```yaml
   - env:
       TITLE: ${{ github.event.pull_request.title }}
     run: printf '%s\n' "$TITLE"
   ```

5. **Never run pull request code under `pull_request_target`.** That event has write access and secrets, even for pull requests from forks. Use `pull_request` to build and test.

6. **Use short-lived credentials.** Prefer OIDC (`id-token: write`) to stored cloud keys, and `npm publish --provenance`. Keep production secrets in a GitHub Environment with required reviewers.

7. **Set `timeout-minutes` on every job.**

## Verification

```bash
for f in .github/workflows/*.yml; do
  grep -q '^permissions:' "$f" || echo "Missing permissions: $f"
done
grep -rnE 'uses:[[:space:]]*[^./][^@]+@' .github/workflows/ \
  | grep -Ev '@[0-9a-f]{40}([[:space:]]|$)' || echo "All actions are pinned."
grep -rnE 'run:.*\$\{\{ *github\.(event|head_ref)' .github/workflows/ \
  || echo "No untrusted input in one-line scripts."
grep -rn 'pull_request_target' .github/workflows/ || echo "No pull_request_target."
```

The script finds one-line problems only. Read multi-line `run:` blocks yourself, and run `actionlint` and `zizmor .github/workflows/` when they are installed.
