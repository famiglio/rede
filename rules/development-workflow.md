---
description: Keep the plan and progress of every task on GitHub, so any agent or person can resume interrupted work.
trigger: always_on
---

# Development Workflow

Keep the plan and the progress of every task on GitHub. A session can stop at any moment, so save the state after every step.

## Rules

1. At the start of a session, before asking questions or editing files, read `git status`, the current branch, the open pull requests, and the open issues. Resume work in progress before starting anything new.
2. Before editing files for a new task, create an issue with the goal, the steps as a checklist, and the verification. Ask the user first if a requirement is unclear.
3. Work on a branch named `<type>/<slug>`, created from an up-to-date `main`. Never commit to `main`.
4. After each step, commit, push, and check the step in the issue. Open a draft pull request after the first push, with `Closes #N` and a Conventional Commits title.
5. Never create, edit, or close milestones.
6. When every step is done and the checks pass, mark the pull request as ready and tell the user. Never merge it: a person squash-merges it.

Use `skills/development-workflow/SKILL.md` for the commands.
