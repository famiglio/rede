# AGENTS.md

Instructions for AI agents that work on this repository. Claude Code and Antigravity load them from the plugin itself. Other agents, such as GitHub Copilot, read this file.

## Start of every session

Before you ask questions or edit files:

1. Read the state:

   ```bash
   git status --short
   git branch --show-current
   gh issue list --state open
   gh pr list --state open
   ```

2. If issues are open, finish them first. A new request waits until every issue of the current plan is closed.
3. For a new request, create one issue for each atomic change, then a branch from an up-to-date `main`, named `<type>/<slug>`.
4. After the first push, open a draft pull request with `Closes #N` for each issue. After each issue, commit, push, and close the issue.
5. When every issue is closed, mark the pull request as ready. Never merge it.

## Rules

Follow these rules in every session. Each one names the skill that holds the commands.

- [`rules/planning-work-in-issues.md`](rules/planning-work-in-issues.md): plan each request as atomic GitHub issues, and close them before planning the next request.
- [`rules/committing-changes.md`](rules/committing-changes.md): make atomic commits.
- [`rules/writing-commit-messages.md`](rules/writing-commit-messages.md): write commit messages in the Conventional Commits format.

Use the other skills in [`skills/`](skills/) when a task matches their description.

## Project

- Install the dependencies with `pnpm install`. Node.js and pnpm versions are in `.nvmrc` and `package.json`.
- Before each commit, run `pnpm lint:check`. `pnpm lint:fix` fixes most problems.
- After you change a skill, a rule, or a `plugin.json`, run `pnpm validate:plugin`.
- `main` accepts only pull requests. The checks `Lint` and `PR title` must pass, and a person squash-merges them.
