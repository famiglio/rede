---
name: development-workflow
description: Plan each request as atomic GitHub issues, deliver them one by one in pushed commits on one branch and pull request, and finish every issue before planning the next request. Use at the start of every session, before editing files, when a new request arrives, and when resuming work that another session or agent started.
license: MIT
compatibility: Requires git >= 2.40 and an authenticated GitHub CLI (gh) >= 2.40 with push access.
metadata:
  author: famiglio
  category: workflow
---

# Development Workflow

Keep the plan and the progress of every request on GitHub, so any agent or person can resume it after an interruption. A session can stop at any moment, for example when an agent runs out of credits, so save the state after every issue, not at the end.

| Where        | What it holds                                              |
| ------------ | ---------------------------------------------------------- |
| Issues       | The plan: one issue for each change, with its verification |
| Branch       | The commits, pushed after each issue                       |
| Pull request | The whole plan: `Closes #N` for each issue, and the checks |

An issue is closed when its change is committed and pushed. The pull request is merged later, by a person.

## Prerequisites

- `gh auth status` succeeds for the repository's account.

## 1. Start or Resume

Before you ask questions or edit files, read the state:

```bash
git status --short
git branch --show-current
gh pr list --state open --json number,title,headRefName,isDraft,body
gh issue list --state open --json number,title,labels
```

Ignore issues labeled `blocked`, and issues that a tool manages, such as the Renovate dependency dashboard.

- **Open issues exist:** a plan is in progress. Finish it before anything else, even if the user asks for something new. Tell the user that the new request waits until the open issues are closed. Only the user can drop an issue, by closing it or labeling it `blocked`. To resume:

  ```bash
  gh issue view N --comments
  git switch <branch> && git pull
  git log --oneline origin/main..HEAD
  ```

  Find the branch in the draft pull request that lists the issue. Continue with the lowest-numbered open issue. Uncommitted changes come from an interrupted session: keep them if they belong to that issue, and ask the user otherwise.

- **No open issues:** plan the request (section 2).

## 2. Plan

Plan the whole request before you edit any file.

1. **Split the request into atomic changes.** Each one can be reviewed and verified on its own. Group changes only when they cannot work apart. Ask the user first if a requirement is unclear.
2. **Create one issue for each change**, in the order you will do them:
   - Title: an imperative summary, such as `Add the theme colors`.
   - Body: what to change, why, and how to verify it.
   - Labels: reuse the existing ones (`gh label list`). Never create, edit, or close milestones.
3. **Create a branch from an up-to-date `main`**, named `<type>/<slug>`, such as `feat/dark-theme`. Use a Conventional Commits type. If the request depends on a pull request that is not merged yet, ask the user before you start.

## 3. Work Issue by Issue

For each issue, from the lowest number:

1. Make only the change of that issue.
2. Run the checks of the project, such as `pnpm lint:check`.
3. Commit with the `git-commit` and `conventional-commit` skills, and push right away:

   ```bash
   git push -u origin HEAD
   ```

4. After the first push, open a draft pull request for the whole plan. Its title becomes the commit message on `main`, so write it in the Conventional Commits format. List every issue of the plan:

   ```bash
   gh pr create --draft --title "feat: ✨ add a dark theme" --body-file pr.md
   ```

   ```markdown
   Closes #12
   Closes #13
   ```

5. Close the issue, with the commit that did it:

   ```bash
   gh issue close N --comment "Done in $(git rev-parse --short HEAD)."
   ```

If you find more work, create a new issue, and add `Closes #N` for it to the pull request.

## 4. Finish

1. When every issue of the plan is closed, run all the checks of the project.
2. Mark the pull request as ready, and wait for the checks on GitHub:

   ```bash
   gh pr ready
   gh pr checks --watch
   ```

3. Tell the user that the pull request is ready. **Never merge it**: a person squash-merges it.
4. Only now plan the next request.
5. After the merge, update `main` and delete the local branch:

   ```bash
   git switch main && git pull
   git branch -D <branch>
   ```

## Verification

```bash
git status --short
gh issue list --state open --json number,title
gh pr list --state open --json number,title,isDraft
```

During the work, the open issues are the work left, and every closed issue has a pushed commit. At the end, no issue of the plan is open, the pull request is ready, its checks pass, and nothing is left uncommitted.
