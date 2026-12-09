---
name: create-github-workflow
description: Write a GitHub Actions workflow that checks every pull request and push to main with the project's own scripts - triggers, concurrency, job names and timeouts, a frozen install with the pinned runtime, one step per check, and the pull request title check - with read-only permissions and actions pinned to a commit SHA. Use when the user adds or changes a file in .github/workflows/, sets up CI, or a check is missing from pull requests.
license: MIT
compatibility: Requires a GitHub repository. Checking the result needs the GitHub CLI (gh).
metadata:
  author: famiglio
  standard: continuous-integration
---

# Create GitHub Workflow

Write the CI workflows of the continuous-integration standard from the templates of this skill, so that CI runs the same checks as a computer. Check the result with the `audit-github-actions` skill.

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

1. **Read the project:** the manifests, scripts, lock file, pinned runtime (`.nvmrc`, `.python-version`, `go.mod` or `rust-toolchain.toml`), and existing workflows. Never invent a command (CI-4).
2. **Name the file** after what it does, with a verb, in kebab-case, such as `check-code-quality-and-tests.yml`, never `ci.yml` (NM-16, NM-17), and write its `name:` in title case (NM-18).
3. **Copy the template** that fits:

   | Template                                                                    | Checks                                         |
   | --------------------------------------------------------------------------- | ---------------------------------------------- |
   | [check-code-quality-and-tests.yml](assets/check-code-quality-and-tests.yml) | Audit, lint, format, spelling, types and tests |
   | [check-pr-title.yml](assets/check-pr-title.yml)                             | The pull request title, with Commitlint (CI-6) |

   The workflow checks of `audit-github-actions` are a third template. The two templates above target Node.js projects with pnpm; for Python, Go or Rust projects, keep the same workflow structure (CI-1 to CI-14) and replace the setup, frozen-install and check steps with the commands of the project's standard (`python-projects`, `golang-projects` or `rust-projects`).

4. **Keep the parts that the standard asks for:**
   - `push` to `main` and `pull_request`, with no `paths` filter, so the job can be required (CI-1, BP-5).
   - `concurrency` that cancels stale pull request runs, never `main` (CI-1).
   - A stable job `name`, which the branch ruleset requires, and `timeout-minutes` (CI-2).
   - A frozen install with the project's pinned runtime, such as `pnpm install --frozen-lockfile` with `.nvmrc`, `uv sync --locked` with `.python-version`, `go mod verify` with `go.mod`, or `cargo` with `rust-toolchain.toml` (CI-3).
   - `permissions: { contents: read }` at the top (CI-8), and `persist-credentials: false` on checkout (CI-10).
5. **Write one step per check,** with the project's scripts, so the failing one is clear (CI-4). Delete the steps of tools the project does not have.
6. **Pin each action** to a full commit SHA, with the version in a comment (CI-9). Take the SHA of a release tag:

   ```sh
   gh api repos/actions/checkout/commits/v7.0.1 --jq .sha
   ```

7. **Upload diagnostics only on failure,** with a short retention (CI-5):

   ```yaml
   - if: failure()
     uses: actions/upload-artifact@<full commit SHA> # v4.6.2
     with:
       name: playwright-report
       path: playwright-report/
       retention-days: 7
   ```

8. **Keep publishing and deploying** in their own workflows, with environments and approvals (CI-7). The `publish-package` skill writes the publish workflow.
9. **Check** the workflow with the `audit-github-actions` skill, then push and watch the run:

   ```sh
   gh pr checks --watch
   ```

   Never say that a workflow passed when you only read the file (QC-10). Then require the new job with the `configure-branch-ruleset` skill.
