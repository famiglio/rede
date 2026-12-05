---
name: development-workflow
description: Plan work as GitHub issues, deliver it in small pushed commits on a branch with a pull request, and resume interrupted work from GitHub alone. Use at the start of every session, before editing files, and when resuming work that another session or agent started.
license: MIT
compatibility: Requires git >= 2.40 and an authenticated GitHub CLI (gh) >= 2.40 with push access.
metadata:
  author: famiglio
  category: workflow
---

# Development Workflow

Keep the plan and the progress of every task on GitHub, so any agent or person can resume it after an interruption. A session can stop at any moment, for example when an agent runs out of credits, so save the state after every step, not at the end.

| Where        | What it holds                                        |
| ------------ | ---------------------------------------------------- |
| Issue        | The goal, the steps as a checklist, and verification |
| Branch       | The commits, pushed after each step                  |
| Pull request | The checks, and the link that closes the issue       |

## Prerequisites

- `gh auth status` succeeds for the repository's account.

## 1. Start or Resume

Before you ask questions or edit files, read the state:

```bash
git status --short
git branch --show-current
gh pr list --state open --json number,title,headRefName,isDraft
gh issue list --state open --json number,title,labels
```

- **Work is in progress** when an open issue has unchecked steps, or an open pull request is a draft. Ignore issues labeled `blocked`, and issues that a tool manages, such as the Renovate dependency dashboard. Take the lowest-numbered one, then:

  ```bash
  gh issue view N --comments
  git switch <branch> && git pull
  git log --oneline origin/main..HEAD
  ```

  Continue from the first unchecked step. Uncommitted changes come from an interrupted session: keep them if they belong to that step, and ask the user otherwise.

- **No work is in progress:** plan the request (section 2).

## 2. Plan

1. **Create one issue for each change** that can be reviewed and merged on its own. Ask the user first if a requirement is unclear.
   - Title: an imperative summary, such as `Add a dark theme`.
   - Body: the goal, the steps as a checklist (`- [ ] …`), and how to verify the result.
   - Labels: reuse the existing ones (`gh label list`). Never create, edit, or close milestones.

2. **Create a branch from an up-to-date `main`**, named `<type>/<slug>`, such as `feat/dark-theme`. Use a Conventional Commits type.

## 3. Work Step by Step

For each step of the issue, in order:

1. Make only the change of that step.
2. Run the checks of the project, such as `pnpm lint:check`.
3. Commit with the `git-commit` and `conventional-commit` skills, and push right away:

   ```bash
   git push -u origin HEAD
   ```

4. After the first push, open a draft pull request. Its title becomes the commit message on `main`, so write it in the Conventional Commits format:

   ```bash
   gh pr create --draft --title "feat: ✨ add a dark theme" --body "Closes #N"
   ```

5. Check the step in the issue body, so the next session knows where to start:

   ```bash
   gh issue view N --json body --jq .body > issue.md
   # Change "- [ ] <step>" to "- [x] <step>" in issue.md.
   gh issue edit N --body-file issue.md
   ```

If you find more work, add a step to the issue. If it is unrelated, create a new issue instead.

## 4. Finish

1. When every step is checked, run all the checks of the project.
2. Mark the pull request as ready, and wait for the checks on GitHub:

   ```bash
   gh pr ready
   gh pr checks --watch
   ```

3. Tell the user that the pull request is ready. **Never merge it**: a person squash-merges it, which closes the issue.
4. After the merge, update `main` and delete the local branch:

   ```bash
   git switch main && git pull
   git branch -D <branch>
   ```

## Verification

```bash
git status --short
gh pr list --state open --json number,title,isDraft
gh issue list --state open --json number,title
```

During the work, the issue shows the next unchecked step, and every finished step is pushed. At the end, the pull request is ready, its checks pass, and nothing is left uncommitted.
