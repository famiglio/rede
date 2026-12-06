---
description: Start a Node.js and TypeScript project from an empty repository, with checks, CI, and a protected main branch.
argument-hint: '<package-name> <what it does> <library|cli|app> <published: yes|no>'
skills:
  - bootstrap-repository
  - bootstrap-node-project
  - create-github-workflow
  - configure-branch-ruleset
  - configure-renovate
  - create-agents-md
---

# Start a Node.js project

Start a Node.js and TypeScript project in this repository.

- Name: `<package-name>`
- What it does: `<one sentence>`
- Kind: `<library | CLI | app>`
- Published to npm: `<yes | no>`

Do these steps in order:

1. Bring the repository to the baseline with the `bootstrap-repository` skill, and the project with the `bootstrap-node-project` skill.
2. Add a workflow that runs the checks on every pull request, with the `create-github-workflow` skill.
3. Configure Renovate with the `configure-renovate` skill.
4. Write `AGENTS.md` with the `create-agents-md` skill.
5. Protect `main` with the `configure-branch-ruleset` skill. Show me the ruleset before you apply it.

When you finish, run the checks and tell me the commands to install, check, and test the project.
