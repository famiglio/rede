---
name: audit-repository
description: Compare a repository with the repository-baseline standard - README, LICENSE, community files, pinned runtimes, .gitignore, .gitattributes, .editorconfig, .config/, agent files and branch protection - report what is missing or wrong, and fix only what the user asks. Use when the user asks to audit, check or tidy a repository, before adopting the Famiglio standards, when build output or secrets are tracked, or when line endings or ignored files misbehave.
license: MIT
compatibility: Requires Git, and the GitHub CLI (gh) for the branch protection check.
metadata:
  author: famiglio
  standard: repository-baseline
---

# Audit Repository

Check a repository against the repository-baseline standard, and report each gap with the requirement it breaks. Change only what the user asks; report the rest (RB-12).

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

<!-- famiglio:requirements:end -->

## Steps

1. **Read the repository:** `git status --short`, the root files, the manifests and the README.
2. **Check the baseline files:**

   ```sh
   for f in README.md LICENSE .gitignore .gitattributes .editorconfig; do
     test -f "$f" || echo "Missing: $f"
   done
   ```

   - `README.md` has the purpose, the prerequisites, the setup from a fresh clone and the checks, with commands from the manifests and workflows (RB-1).
   - `LICENSE`, or a notice for a private repository (RB-2).
   - For a public or shared repository, `CONTRIBUTING.md` and `SECURITY.md`, and `.github/CODEOWNERS` when teams own parts of it (RB-3).
   - `.editorconfig` with `root = true` (RB-9), from the `spellbook-editorconfig` skill.

3. **Check the pinned runtimes** (RB-4): `.nvmrc`, `engines` and `packageManager` for Node.js, or `.python-version` for Python. Other languages follow their project standard, such as `rust-toolchain.toml`.
4. **Check what Git ignores and tracks** with [references/gitignore.md](references/gitignore.md) (RB-5 to RB-7):

   ```sh
   git ls-files | grep -E '(^|/)(node_modules|dist|build|coverage|\.next|\.turbo)/|(^|/)\.DS_Store$|(\.tsbuildinfo|\.log)$' || echo "No tracked build output."
   git check-ignore -q pnpm-lock.yaml && echo "The lock file is ignored."
   ```

5. **Check the line endings** with [references/gitattributes.md](references/gitattributes.md) (RB-8):

   ```sh
   git ls-files --eol | grep -E 'i/crlf|i/mixed'
   ```

6. **Check the root** with [references/dot-config.md](references/dot-config.md): tool configuration that a tool reads from `.config/` by itself belongs there (RB-10).
7. **Check the agent files:** `AGENTS.md` links to the standards, and `CLAUDE.md` imports it (AG-1, AG-5). When they are missing, use the `adopt-famiglio` skill.
8. **Check the branch protection:**

   ```sh
   gh api "repos/{owner}/{repo}/rules/branches/$(gh repo view --json defaultBranchRef --jq .defaultBranchRef.name)"
   ```

   When it lists no rules, use the `configure-branch-ruleset` skill.

9. **For a VS Code team,** check `.vscode/` with the `spellbook-vscode-config` skill (RB-11).
10. **Report** each gap with its requirement ID and the skill that fixes it. Fix only what the user chooses, each fix in its own commit, with the `commit-change` skill. Ask before removing a tracked file from Git.

## References

| File                                            | Read it to                                              |
| ----------------------------------------------- | ------------------------------------------------------- |
| [gitignore.md](references/gitignore.md)         | Write `.gitignore`, and stop tracking generated files.  |
| [gitattributes.md](references/gitattributes.md) | Write `.gitattributes`, and normalize the line endings. |
| [dot-config.md](references/dot-config.md)       | Move tool configuration to `.config/`.                  |
