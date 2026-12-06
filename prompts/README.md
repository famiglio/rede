# Prompts

Ready requests for an agent with the rede plugin. Each prompt starts a job of one or more skills, and says what the agent must deliver.

Paste a prompt into the agent, or mention its file, such as `@prompts/setup/start-node-project.md`, then replace each `<placeholder>`. The `skills` field of each prompt lists the skills that it uses.

## Topics

### Setup

- [Start a Node.js project](./setup/start-node-project.md): Start a Node.js and TypeScript project from an empty repository, with checks, CI, and a protected main branch.
- [Start a monorepo](./setup/start-monorepo.md): Lay out a pnpm monorepo with Turborepo and Changesets, or turn a single-package repository into one.
- [Start a Python project](./setup/start-python-project.md): Start a Python project with uv, Ruff, mypy, and pytest, and the same checks as every famiglio project.
- [Adopt the standards](./setup/adopt-standards.md): Audit an existing repository, fix its baseline, and install the rede standards in its docs.
