# Prepare a Pull Request

Read this before you mark your own pull request as ready.

1. **Keep it small** (PR-1). Aim for about 400 changed lines, without lock files and snapshots. Split a larger plan across a few branches.

2. **Read your own diff** before you mark the pull request ready (PR-2):

   ```bash
   git fetch origin
   git diff --stat origin/main...HEAD
   git diff origin/main...HEAD
   ```

   Remove debug output, commented-out code, and temporary files.

   If the `coderabbit` CLI is installed and signed in, also run a CodeRabbit review, and fix its `critical` and `major` findings (PR-9): follow [CodeRabbit review](coderabbit-review.md).

3. **Write the description** with `.github/PULL_REQUEST_TEMPLATE.md` if it exists (PR-3). Otherwise:

   ```markdown
   Closes #12
   Closes #13

   ## Why

   One or two sentences on the problem.

   ## Changes

   - What changed, for the reviewer.

   ## Checks

   - `pnpm lint:check` passes.
   - Not run: the end-to-end tests, because …
   ```

   List the checks that ran and the ones that did not. Never imply that something passed (PR-4).

4. **Push any committed review fixes, then mark the pull request ready only when the checks pass on GitHub:**

   ```bash
   git push
   gh pr checks --watch
   ```
