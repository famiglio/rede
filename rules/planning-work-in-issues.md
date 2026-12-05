---
description: Plan each request as atomic GitHub issues, and close all of them before planning the next request, so any agent or person can resume interrupted work.
trigger: always_on
---

# Development Workflow

Keep the plan and the progress of every request on GitHub. A session can stop at any moment, so save the state after every issue.

## Rules

1. At the start of a session, before asking questions or editing files, read `git status`, the current branch, the open pull requests, and the open issues.
2. If open issues exist, finish them before anything else. Do not plan a new request until every issue of the current plan is closed: tell the user that it waits. Only the user can drop an issue, by closing it or labeling it `blocked`.
3. Before editing files for a new request, split it into atomic changes, and create one issue for each, or for each group of changes that cannot work apart.
4. Work on one branch for the plan, named `<type>/<slug>` and created from an up-to-date `main`. Never commit to `main`.
5. Work on one issue at a time, from the lowest number. Commit, push, then close the issue with a comment that names the commit.
6. After the first push, open one draft pull request for the plan, with a Conventional Commits title and `Closes #N` for each issue.
7. Never create, edit, or close milestones.
8. When every issue is closed and the checks pass, mark the pull request as ready and tell the user. Never merge it: a person squash-merges it.

Use `skills/planning-work-in-issues/SKILL.md` for the commands.
