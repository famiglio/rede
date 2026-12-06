---
name: bootstrap-repository
description: Bring an empty or almost empty repository to the state of a Famiglio starter (starter-package, starter-monorepo, or starter-nextjs) or of a Python project, by running the other rede skills in order - the workflow and naming guides, .config/, the baseline files, editor settings, the project, quality tools, dependencies, releases, agent files and docs, CI, and branch protection - one issue per step. Use when a repository has no commits or only an initial commit, or when the user asks to initialize, scaffold, or set up a new repository.
license: MIT
compatibility: Requires Git and the GitHub CLI (gh), with Node.js and pnpm for a Node.js project, or uv for a Python project.
metadata:
  author: famiglio
  category: workflow
---

# Bootstrap Repository

Turn a new repository into one that matches a Famiglio starter, with each step done by the skill that owns it.

## Prerequisites

- The repository is on GitHub and cloned, and `git status --short` prints nothing.
- It has at least one commit on the default branch, such as an initial commit with a README and a license, so that a pull request has a base. If it has none, ask the user to push one.
- `gh auth status` succeeds.

## Procedure

1. **Choose the target with the user,** and wait for the answer:

   | Target                      | For                                                 |
   | --------------------------- | --------------------------------------------------- |
   | `famiglio/starter-package`  | A TypeScript package published to npm               |
   | `famiglio/starter-monorepo` | A TypeScript monorepo with Turborepo and Changesets |
   | `famiglio/starter-nextjs`   | A Next.js app                                       |
   | A Python project            | A Python package or app with uv                     |

   Ask also which editor the team uses, and whether the project is published.

2. **List the files of the starter.** They are the checklist of the steps below:

   ```bash
   gh api 'repos/famiglio/<starter>/git/trees/HEAD?recursive=1' --jq '.tree[] | select(.type == "blob") | .path'
   ```

   Skip the skill folders of the starter, such as `.agents/`, `.claude/skills/`, and `.openhands/`, and `skills-lock.json`: the rede plugin gives the skills. When a starter file and a rede skill disagree, follow the skill, and tell the user.

3. **Plan the work** with the `plan-work-in-issues` skill: one issue per step of step 4, on one branch, such as `chore/bootstrap`, and one draft pull request. Read the guides first, and follow them in every step: `naming-files`, `naming-scripts`, `naming-github-workflows`, and `writing-commit-messages`.

4. **Run each step with its skills,** in this order. After each step, run the checks that exist so far, commit, push, and close its issue.

   | Step                 | Skills                                                                                                                                     |
   | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
   | Configuration folder | `use-dot-config`                                                                                                                           |
   | Baseline files       | `audit-repository`, `create-gitignore`, `create-gitattributes`                                                                             |
   | Editor               | `configure-editorconfig`, and `configure-vscode` for VS Code                                                                               |
   | Project              | `bootstrap-node-project` or `bootstrap-python-project`, with `bootstrap-monorepo-with-pnpm` and `configure-turborepo` for a monorepo       |
   | Code quality         | `configure-prettier`, `configure-eslint`, `configure-typescript`, `configure-cspell`, or `configure-ruff` for Python; `run-quality-checks` |
   | Commits              | `configure-commitlint`, `configure-czg`, `configure-lefthook`                                                                              |
   | Tests                | `test-with-vitest`, `test-with-playwright` for an app, or `test-with-pytest`                                                               |
   | Dependencies         | `managing-dependencies-with-pnpm` or `configure-uv`, `secure-dependencies`, `configure-renovate`                                           |
   | Releases             | `version-with-changesets` or `version-with-commitizen`, with `publish-to-npm` or `publish-to-pypi` for a published package                 |
   | Agents and docs      | `create-agents-md`, `set-up-standards`, `write-docs`, and `write-adr` to record the choice of the starter                                  |
   | GitHub               | `create-github-workflow`, `secure-github-actions`, `configure-coderabbit`                                                                  |

   Skip a step that does not apply, such as releases for an app that is not published, and say why in its issue.

5. **Compare the result with the starter.** List the files of the checklist that the repository does not have, and tell the user why each one is missing.

6. **Protect the default branch** with the `configure-branch-ruleset` skill, once the checks of the pull request pass. Then mark the pull request as ready.

## Verification

```bash
git ls-files
gh pr checks
```

Every file of the checklist exists, or the user agreed to skip it, and every check of the pull request passes.
