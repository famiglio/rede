---
name: pull-request-review
description: Prepare a focused pull request - self-review the diff, write a truthful description - and review pull requests with Conventional Comments that mark what blocks the merge. Use when opening or marking a pull request ready, writing its description, or reviewing someone's pull request.
license: MIT
compatibility: Requires git >= 2.40 and an authenticated GitHub CLI (gh) >= 2.40.
metadata:
  author: famiglio
  category: workflow
---

# Pull Requests and Reviews

Small pull requests get better reviews, and labeled comments show the author what must change before the merge. Open and update pull requests with the `development-workflow` skill: one draft pull request for each plan, squash-merged by a person.

## Prepare a pull request

1. **Keep the plan small.** Aim for about 400 changed lines, without lock files and snapshots. If a request is much larger, propose to the user to split it into several plans.

2. **Read your own diff** before you mark the pull request ready:

   ```bash
   git fetch origin
   git diff --stat origin/main...HEAD
   git diff origin/main...HEAD
   ```

   Remove debug output, commented-out code, and temporary files.

   If the `coderabbit` CLI is installed and signed in, also run a CodeRabbit review, and fix its `critical` and `major` findings (see the `coderabbit` skill).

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

## Review a pull request

1. **Read the description and the diff:** `gh pr view <N>` and `gh pr diff <N>`.
2. **Look for substance:** wrong behavior, missed edge cases, security problems, broken public contracts, and missing tests. Leave formatting to the tools.
3. **Label each comment** with [Conventional Comments](https://conventionalcomments.org/):

   | Label                        | Blocks the merge?   |
   | ---------------------------- | ------------------- |
   | `issue (blocking):`          | Yes                 |
   | `question:`                  | Until it's answered |
   | `suggestion (non-blocking):` | No                  |
   | `nitpick (non-blocking):`    | No                  |
   | `praise:`                    | No                  |

   ```text
   issue (blocking): An empty list reaches `parse()` here, and it throws.
   suggestion (non-blocking): Extract this check, which repeats in three places.
   ```

4. **Review agents' changes as strictly as people's.**

## Verification

```bash
git diff --stat origin/main...HEAD
gh pr checks
```

Only the files of the plan changed, the required checks pass, and no `issue (blocking):` thread is open.
