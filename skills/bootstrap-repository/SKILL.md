---
name: bootstrap-repository
description: Set up a new repository, or bring an existing one up to the Famiglio standards, from a famiglio starter template - baseline files, editor, project tools, quality checks, hooks, tests, dependencies, releases, agent files, CI, branch protection and GitHub apps - as one plan of issues, one skill per step. Use when the user asks to create, start, scaffold or bootstrap a repository or project, or to bring a repository up to the Famiglio standards.
license: MIT
compatibility: Requires Git and the GitHub CLI (gh), signed in with admin access to the repository.
metadata:
  author: famiglio
  standard: repository-baseline
---

# Bootstrap Repository

Give a repository the baseline of the repository-baseline standard and the tools of its project type, by running the other skills in order. Each step is an issue of one plan.

<!-- famiglio:requirements:start repository-baseline -->
<!-- Copied from the repository-baseline standard by `pnpm sync:skills`. Do not edit. -->

- **RB-1** (must) Keep `README.md` at the root, with the purpose, the prerequisites, the setup from a fresh clone, and the checks. Take its commands from the manifests and workflows.
- **RB-2** (must) Keep `LICENSE` at the root, or a notice for a private repository.
- **RB-3** (should) Give public or shared repositories `CONTRIBUTING.md` and `SECURITY.md`, and `.github/CODEOWNERS` when teams own parts of the code.
- **RB-4** (must) Pin the runtime and the package manager: `.nvmrc`, `engines` and `packageManager` for Node.js, or `.python-version` for Python.
- **RB-5** (must) Ignore dependencies, build output, caches, logs and local secrets in `.gitignore`, and track an `.env.example` when the project reads environment variables.
- **RB-6** (must not) Ignore lock files, such as `pnpm-lock.yaml` or `uv.lock`.
- **RB-7** (must not) Track generated files, such as `node_modules/`, `dist/`, `coverage/`, `*.tsbuildinfo`, `*.log` or `.DS_Store`.
- **RB-8** (must) Commit a `.gitattributes` that stores text files with LF line endings and marks binary files as `binary`.
- **RB-9** (must) Commit an `.editorconfig` with `root = true`, from `@famiglio/editorconfig` when the project uses the spellbook tools.
- **RB-10** (should) Put tool configuration in `.config/` when the tool reads it from there by itself, and leave at the root what a tool requires there. Never move a file only to load it again with a `--config` flag.
- **RB-11** (should) Share editor settings and recommended extensions in `.vscode/` when the team uses VS Code.
- **RB-12** (must not) Create, move or delete files outside the task. Report missing baseline files instead.
- **RB-13** (should) List the GitHub apps that the repository relies on in its documentation, with what each app does and the requirement it serves, so a new maintainer knows what to install.

<!-- famiglio:requirements:end -->

## Steps

1. **Check the start:** verify `gh auth status` succeeds. For an **existing** repository, also check that it is on GitHub and cloned, `git status --short` prints nothing, and the default branch has at least one commit so that a pull request has a base. For a **new** repository, create and clone it in step 2 before running those clone and commit checks.
2. **Choose the starter with the user,** and wait for the answer:

   | Starter                     | For                                                 |
   | --------------------------- | --------------------------------------------------- |
   | `famiglio/starter-package`  | A TypeScript package published to npm               |
   | `famiglio/starter-monorepo` | A TypeScript monorepo with Turborepo and Changesets |
   | `famiglio/starter-nextjs`   | A Next.js app                                       |
   | `famiglio/starter`          | Any other project                                   |

   Ask too which editor the team uses, and whether the project is published. A new repository can start from the template (using the full `<starter>` name from the table):

   ```sh
   gh repo create <owner>/<name> --template <starter> --private --clone
   cd <name>
   ```

   After creating and cloning a new repository, verify `git status --short` prints nothing and the default branch has at least one commit.

3. **List the files of the starter.** They are the checklist of the next steps, using the full `<starter>` name from step 2:

   ```sh
   gh api 'repos/<starter>/git/trees/HEAD?recursive=1' --jq '.tree[] | select(.type == "blob") | .path'
   ```

   Skip the skill folders, such as `.agents/` and `.claude/skills/`: the rede plugin gives the skills. When a starter file and a skill disagree, follow the skill, and tell the user.

4. **Plan the work** with the `plan-work-in-issues` skill: one issue for each row of the table below that applies, on one branch and one draft pull request.
5. **Run each step with its skills,** in this order, and commit each one with the `commit-change` skill:

   | Step           | Skills                                                                                                                             |
   | -------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
   | Baseline files | `audit-repository`                                                                                                                 |
   | Editor         | `spellbook-editorconfig`, and `spellbook-vscode-config` for VS Code teams                                                          |
   | Project        | `bootstrap-node-project`, `bootstrap-monorepo`, `bootstrap-python-project`, `bootstrap-go-project` or `bootstrap-rust-project`     |
   | Quality checks | the `spellbook-*` skills of ESLint, Prettier, CSpell and TypeScript, then `run-quality-checks`                                     |
   | Commits        | `spellbook-commitlint-config`, `spellbook-cz-config` and `configure-lefthook`                                                      |
   | Tests          | `add-tests`                                                                                                                        |
   | Dependencies   | `configure-renovate`                                                                                                               |
   | Releases       | `prepare-release`, and `publish-package` for a published package                                                                   |
   | Agents         | `adopt-famiglio`, and `write-adr` to record the choice of the starter                                                              |
   | CodeRabbit     | `configure-coderabbit`                                                                                                             |
   | GitHub         | `create-github-workflow` (adapted to the project's language standard for Python, Go or Rust) and `audit-github-actions`            |
   | GitHub apps    | list the GitHub apps that the adopted standards ask for in the repository's documentation (RB-13), checked with `audit-repository` |

   Skip a step that does not apply, such as releases for an app that is not published, and say why in its issue. For Python, Go or Rust projects without Node.js tooling, adapt the CI workflow steps in `create-github-workflow` to that language's project standard (`python-projects`, `golang-projects` or `rust-projects`), and run `node scripts/apply-repository-settings.ts` directly (or apply the ruleset JSON with `gh api`) in `configure-branch-ruleset`. Some of these skills are not written yet: until they are, follow the standard that the row applies.

6. **Compare the result with the checklist** of step 3. Tell the user which files the repository does not have, and why.
7. **Prepare the default-branch ruleset** with the `configure-branch-ruleset` skill once the pull request checks pass (so the exact job names are known): write `.github/rulesets/protect-default-branch.json`, add the settings script when used, commit them on the branch, and show the `--dry-run` output to the user (BP-8).
8. **Check** the result:

   ```sh
   git ls-files
   gh pr checks
   ```

   Every file of the checklist exists, or the user agreed to skip it, and every check passes. Then mark the pull request ready; a person merges it (IW-11, IW-12).

9. **Ask an administrator to apply the ruleset** after the pull request merges, from the up-to-date default branch, and verify the active rules with `configure-branch-ruleset` (AG-10, BP-8).
10. **Ask a person to install the GitHub apps** listed in the repository's documentation for the adopted standards (RB-13), and check them with the GitHub apps step of `audit-repository`. An agent never installs an app (AG-10).
