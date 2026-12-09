---
name: audit-github-actions
description: Audit the GitHub Actions workflows for security and correctness with actionlint and zizmor - permissions, actions pinned to a commit SHA, persisted credentials, untrusted input in run scripts, pull_request_target, OIDC and environments - and fix what they report. Use when the user adds or changes a file in .github/workflows/, asks for a CI security review, or actionlint or zizmor report a problem.
license: MIT
compatibility: Requires a GitHub repository. Running the tools on a computer needs actionlint and zizmor, or Docker.
metadata:
  author: famiglio
  standard: continuous-integration
---

# Audit GitHub Actions

Check the workflows against the security requirements of the continuous-integration standard, with actionlint and zizmor on every pull request, and fix each finding at its cause.

<!-- famiglio:requirements:start continuous-integration -->
<!-- Copied from the continuous-integration standard by `pnpm sync:skills`. Do not edit. -->

- **CI-1** (must) Trigger the checks on pull requests and on pushes to `main` only, and cancel stale runs of a pull request, never of `main`.
- **CI-2** (must) Give each job a stable `name` and a `timeout-minutes`.
- **CI-3** (must) Install with the lock file frozen, and with the runtime version that the project pins.
- **CI-4** (must) Run each check, such as lint, types, build and tests, as its own step, with the project's scripts. Never invent a command.
- **CI-5** (should) Upload diagnostics only on failure, with a short retention.
- **CI-6** (must) Check the pull request title with Commitlint when pull requests are squash-merged (CM-9).
- **CI-7** (must) Keep publishing and deploying in their own workflows, with environments and approvals.
- **CI-8** (must) Set `permissions: { contents: read }`, or `permissions: {}`, at the top of every workflow, and grant write permissions only to the job that needs them.
- **CI-9** (must) Pin every external action and reusable workflow to a full 40-character commit SHA, with the version in a comment.
- **CI-10** (must) Set `persist-credentials: false` on `actions/checkout`, unless a later step must push.
- **CI-11** (must not) Put `${{ github.event.* }}` or `${{ github.head_ref }}` directly in a `run:` script. Pass the value through `env:`, and quote it.
- **CI-12** (must not) Check out or run pull request code in a `pull_request_target` workflow.
- **CI-13** (must) Prefer short-lived OIDC credentials, with `id-token: write` on the deploying job only, to stored keys.
- **CI-14** (must) Keep production credentials in GitHub Environments, with branch rules and required reviewers.
- **CI-15** (should) Turn on the CodeQL default setup, which scans every language that GitHub finds in the repository. It is free on a public repository.

<!-- famiglio:requirements:end -->

## Steps

1. **Add the workflow check** [assets/check-workflows.yml](assets/check-workflows.yml) to `.github/workflows/`, so that every pull request runs actionlint and zizmor. Require its `Workflows` job with the `configure-branch-ruleset` skill.
2. **Run the tools** on the computer when they are installed:

   ```sh
   actionlint
   zizmor .github/workflows/
   ```

3. **Look for the common problems:**

   ```sh
   for f in .github/workflows/*.yml; do
     grep -q '^permissions:' "$f" || echo "Missing permissions: $f"
   done
   grep -rnE 'uses:[[:space:]]*[^./][^@]+@' .github/workflows/ | grep -Ev '@([0-9a-f]{40}|sha256:[0-9a-f]{64})([[:space:]]|$)' || echo "All actions are pinned."
   grep -rnE 'run:.*\$\{\{ *github\.(event|head_ref)' .github/workflows/ || echo "No untrusted input in one-line scripts."
   grep -rn 'pull_request_target' .github/workflows/ || echo "No pull_request_target."
   ```

   The script finds one-line problems only: read multi-line `run:` blocks yourself.

4. **Fix each finding:**
   - **Permissions:** `permissions: { contents: read }` at the top, and write permissions only on the job that needs them (CI-8).
   - **Pins:** a full commit SHA with the version in a comment, never a tag (CI-9).
   - **Checkout:** `persist-credentials: false`, unless a later step pushes (CI-10).
   - **Untrusted input:** pass `${{ github.event.* }}` and `${{ github.head_ref }}` through `env:`, and quote the variable (CI-11):

     ```yaml
     - env:
         TITLE: ${{ github.event.pull_request.title }}
       run: printf '%s\n' "$TITLE"
     ```

   - **`pull_request_target`:** never check out or run the code of the pull request in it (CI-12). Use `pull_request`.
   - **Credentials:** OIDC with `id-token: write` on the deploying job only (CI-13), and production secrets in a GitHub Environment with required reviewers (CI-14).

5. **Ignore a finding only with its reason,** in the format that the tool documents, such as a `# zizmor: ignore[<rule>]` comment that says why (QC-9).
6. **Check** that the `Workflows` job passes on the pull request:

   ```sh
   gh pr checks --watch
   ```
