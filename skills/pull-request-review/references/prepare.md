# Prepare a Pull Request

Read this before you mark your own pull request as ready.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:903c29917e1689cbbf699c324192b8cf15e2b9ee713551b1a1df159c60740c31 -->

1. **Keep the plan small.** Aim for about 400 changed lines, without lock files and snapshots. If a request is much larger, propose to the user to split it into several plans.

2. **Read your own diff** before you mark the pull request ready:

   ```bash
   git fetch origin
   git diff --stat origin/main...HEAD
   git diff origin/main...HEAD
   ```

   Remove debug output, commented-out code, and temporary files.

   If the CodeRabbit CLI is installed and signed in, also run a review and fix its critical and major findings (see the [CodeRabbit skill](../../coderabbit/SKILL.md)).

3. **Write the description** with `.github/PULL_REQUEST_TEMPLATE.md` if it exists. Otherwise:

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

   List the checks that ran and the ones that did not. Never imply that something passed.

4. **Mark it ready only when the checks pass on GitHub:** `gh pr checks --watch`.

<!-- /coderabbit-ai-generated:v1 -->
