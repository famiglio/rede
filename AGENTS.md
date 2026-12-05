# AGENTS.md

Instructions for AI agents that work on this repository. Claude Code and Antigravity load them from the plugin itself. Other agents, such as GitHub Copilot, read this file.

## Rules

Follow these rules in every session. Each one names the skill that holds the commands.

- [`rules/development-workflow.md`](rules/development-workflow.md): plan each request as atomic GitHub issues, and close them before planning the next request.
- [`rules/git-commit.md`](rules/git-commit.md): make atomic commits.
- [`rules/conventional-commit.md`](rules/conventional-commit.md): write commit messages in the Conventional Commits format.

Use the other skills in [`skills/`](skills/) when a task matches their description.

## Project

- Install the dependencies with `pnpm install`. Node.js and pnpm versions are in `.nvmrc` and `package.json`.
- Before each commit, run `pnpm lint:check`. `pnpm lint:fix` fixes most problems.
- After you change a skill, a rule, or a `plugin.json`, run `pnpm validate:plugin`.
- `main` accepts only pull requests. The checks `Lint` and `PR title` must pass, and a person squash-merges them.
