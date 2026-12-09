---
name: plan-work-in-issues
description: Plan each request as a plan issue with one issue per step, deliver the steps one at a time in pushed commits on one branch and a draft pull request, and keep the plan up to date so that any agent or person can resume it. Use when a session starts, before editing files, when a new request arrives, when resuming work that another session started, and when a pull request of the plan is merged.
license: MIT
compatibility: Requires Git and the GitHub CLI (gh), signed in with push access to the repository.
metadata:
  author: famiglio
  standard: issue-workflow
---

# Plan Work in Issues

Keep the plan and the progress of every request on GitHub, as the issue-workflow standard says, so that the work survives an interrupted session. Save the state after every issue, not at the end.

| Where        | What it holds                                                    |
| ------------ | ---------------------------------------------------------------- |
| Plan issue   | The task list of the steps, ticked as each one is pushed         |
| Step issues  | What to change, why, and how to verify it                        |
| Branch       | The commits, pushed after each issue                             |
| Pull request | `Closes #N` for each issue it delivers, a link to the plan issue |

<!-- famiglio:requirements:start issue-workflow -->
<!-- Copied from the issue-workflow standard by `pnpm sync:skills`. Do not edit. -->

- **IW-1** (must) Before editing files, read the Git state, the open issues and the open pull requests.
- **IW-2** (must) Continue the open plan before planning a new request. Only a person drops an issue, by closing it or labeling it `blocked`.
- **IW-3** (must) Plan a request before editing files: one plan issue with a task list of its steps, and one issue for each step or topic, linked from the plan.
- **IW-4** (must) Give each issue an imperative title, and a body that says what to change, why, and how to verify it.
- **IW-5** (must) Work on one branch for the plan, created from an up-to-date `main` and named `<type>/<issue>-<slug>` after the plan issue, such as `docs/43-workflow-standards`. Never commit to `main`.
- **IW-6** (may) Split a large plan into a few branches, each with its own pull request, when their steps can be reviewed apart. Each branch is named after the plan issue or the first issue it delivers.
- **IW-7** (must) Work on one issue at a time. Commit and push when it is done, and tick its box in the plan issue.
- **IW-8** (must) After the first push, open a draft pull request with a Conventional Commits title, `Closes #N` for each issue it delivers, and a link to the plan issue.
- **IW-9** (should) Reuse the existing labels. Work found along the way becomes a new issue, linked from the plan.
- **IW-10** (must) An issue closes when the pull request that delivers it is merged, through `Closes #N`. Never close by hand an issue whose change is not on `main`.
- **IW-11** (must) When every issue of the branch is done and the checks pass, mark the pull request as ready.
- **IW-12** (must) Only a person merges a pull request, with a squash merge. An agent never merges.

<!-- famiglio:requirements:end -->

## Steps

1. **Read the state** before you ask questions or edit files (IW-1):

   ```sh
   git status --short
   git branch --show-current
   gh issue list --state open --limit 1000 --json number,title,labels
   gh pr list --state open --limit 1000 --json number,title,headRefName,isDraft
   ```

   Ignore issues labeled `blocked`, and issues that a tool manages, such as the Renovate dependency dashboard.

2. **Choose what to do:**
   - **An open plan exists:** continue it before any new request (IW-2). Follow [references/resume.md](references/resume.md).
   - **A new request, and no open plan:** plan it first (IW-3). Follow [references/plan.md](references/plan.md).
   - **Every issue of the branch is done:** follow [references/finish.md](references/finish.md).
3. **Work one issue at a time** (IW-7), as [references/work.md](references/work.md) says: change, check, commit with the `commit-change` skill, push, and tick the box in the plan issue.
4. **Open a draft pull request** after the first push (IW-8), with the title, the `Closes #N` lines and the plan link of [references/work.md](references/work.md).
5. **Mark it ready** when every issue of the branch is done and the checks pass (IW-11). Never merge it: a person squash-merges it (IW-12).
6. **Check** that the state on GitHub matches the work:

   ```sh
   git status --short
   plan=<plan-number>
   gh issue view "$plan" --json body --jq .body
   gh pr view --json isDraft,statusCheckRollup
   ```

   Every pushed issue is ticked, nothing is left uncommitted, and no issue was closed by hand (IW-10).

## References

| File                              | Read it to                                                      |
| --------------------------------- | --------------------------------------------------------------- |
| [plan.md](references/plan.md)     | Turn a new request into a plan issue, step issues and a branch. |
| [resume.md](references/resume.md) | Continue a plan that another session started.                   |
| [work.md](references/work.md)     | Deliver one issue: commit, push, tick, and the pull request.    |
| [finish.md](references/finish.md) | Mark the pull request ready, and clean up after the merge.      |
