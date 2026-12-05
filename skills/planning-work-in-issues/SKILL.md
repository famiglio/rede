---
name: planning-work-in-issues
description: Plan each request as atomic GitHub issues, deliver them one by one in pushed commits on one branch and pull request, and finish every issue before planning the next request. Use at the start of every session, before editing files, when a new request arrives, and when resuming work that another session or agent started.
license: MIT
compatibility: Requires git >= 2.40 and an authenticated GitHub CLI (gh) >= 2.40 with push access.
metadata:
  author: famiglio
  category: workflow
---

# Planning Work in Issues

Keep the plan and the progress of every request on GitHub, so any agent or person can resume it after an interruption. A session can stop at any moment, for example when an agent runs out of credits, so save the state after every issue, not at the end.

| Where        | What it holds                                              |
| ------------ | ---------------------------------------------------------- |
| Issues       | The plan: one issue for each change, with its verification |
| Branch       | The commits, pushed after each issue                       |
| Pull request | The whole plan: `Closes #N` for each issue, and the checks |

An issue is closed when its change is committed and pushed. The pull request is merged later, by a person.

## Prerequisites

- `gh auth status` succeeds for the repository's account.

## Start every session here

Before you ask questions or edit files, read the state:

```bash
git status --short
git branch --show-current
gh pr list --state open --json number,title,headRefName,isDraft,body
gh issue list --state open --json number,title,labels
```

Ignore issues labeled `blocked`, and issues that a tool manages, such as the Renovate dependency dashboard. Then choose the step:

- **Open issues exist:** a plan is in progress. Never plan a new request yet: follow [resume](references/resume.md), then [work](references/work.md).
- **No open issues, and a new request:** follow [plan](references/plan.md), then [work](references/work.md).
- **Every issue of the plan is closed:** follow [finish](references/finish.md). Never merge the pull request: a person squash-merges it.

## Verification

```bash
git status --short
gh issue list --state open --json number,title
gh pr list --state open --json number,title,isDraft
```

During the work, the open issues are the work left, and every closed issue has a pushed commit. At the end, no issue of the plan is open, the pull request is ready, its checks pass, and nothing is left uncommitted.
