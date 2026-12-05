---
id: bootstrap-repository
description: 'Start a new repository with everything a Famiglio starter has, one reviewed step at a time.'
labels: [workflow, famiglio]
---

# New repositories

> Start a new repository with everything a Famiglio starter has, one reviewed step at a time.

---

## Purpose

A repository that starts with the same files, tools, and checks as the Famiglio starters is easy to join, and catches problems from the first pull request.

## Prerequisites

- A GitHub repository with at least one commit.
- The rede plugin, installed in your agent.

## Dependencies

- Git and the [GitHub CLI](https://cli.github.com/)
- Node.js and pnpm, or uv for Python

---

## Choose the target

### Correct way

Pick the starter that matches the project: `starter-package`, `starter-monorepo`, or `starter-nextjs`, or a Python project. Its files are the checklist.

### Bad way

Adding tools one by one as you need them. Each project ends with a different setup.

## Build it step by step

### Correct way

One issue per step, in one pull request: configuration folder, baseline files, editor, project, quality tools, commits, tests, dependencies, releases, agent files and docs, and CI. Protect the main branch at the end.

### Bad way

One commit with every file of the starter. Nobody can review it, and files the project does not need come along.

---

## Examples

```text
/rede:bootstrap-repository
```

---

## Verification

```bash
gh pr checks
```

Every check of the pull request passes.

## Troubleshooting

| Problem                               | Solution                                                          |
| ------------------------------------- | ----------------------------------------------------------------- |
| The pull request has no base          | Push an initial commit with a README and a license first.         |
| A starter file disagrees with a skill | Follow the skill, and record the difference in `docs/standards/`. |

## Related

- [New Node.js projects](./bootstrap-node-project.md): Start every Node.js project with the same tools and checks.
- [New Python projects](./bootstrap-python-project.md): Start every Python project with the same tools and checks.
- [Branch rulesets](./configure-branch-ruleset.md): Protect the main branch, so every change reaches it through a reviewed pull request.
