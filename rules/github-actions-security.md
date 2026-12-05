---
description: Harden GitHub Actions workflows - least-privilege permissions, actions pinned to commit SHAs, no persisted credentials, no untrusted input in scripts, and no pull request code under pull_request_target.
trigger: glob
globs: '.github/workflows/**/*.yml, .github/workflows/**/*.yaml, .github/actions/**/action.yml, .github/actions/**/action.yaml'
---

# GitHub Actions Security

## Rules

1. Set `permissions: { contents: read }`, or `permissions: {}`, at the top of every workflow. Grant write permissions only to the job that needs them.
2. Pin every external action and reusable workflow to a full 40-character commit SHA, with the version in a comment: `uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1`.
3. Set `persist-credentials: false` on `actions/checkout`, unless a later step must push.
4. Never put `${{ github.event.* }}` or `${{ github.head_ref }}` directly in a `run:` script. Pass the value through `env:`, and quote it: `printf '%s\n' "$TITLE"`.
5. Never check out or run pull request code in a `pull_request_target` workflow. Build and test pull requests with `pull_request`.
6. Prefer short-lived OIDC credentials (`id-token: write`, on the deploying job only) to stored keys. Publish to npm with provenance.
7. Keep production credentials in GitHub Environments, with branch rules and required reviewers.
8. Set `timeout-minutes` on every job.

Use `skills/securing-github-actions/SKILL.md` for the checks.
