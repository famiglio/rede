---
description: Name new files and folders in lowercase kebab-case with lowercase extensions, keep the standard uppercase names, and rename case-only changes in two steps.
trigger: always_on
---

# File Names

## Rules

1. Name new files and folders in lowercase ASCII kebab-case: `build-registry.ts`, `file-naming-conventions.md`. No spaces, uppercase letters, underscores, or accented letters.
2. Use lowercase extensions, and `.yml` rather than `.yaml` unless a tool requires `.yaml`.
3. Keep the standard uppercase names: `README.md`, `LICENSE`, `CHANGELOG.md`, `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `Dockerfile`, `Makefile`.
4. Keep the names that tools require, such as `SKILL.md`, `.github/ISSUE_TEMPLATE/`, and `.github/PULL_REQUEST_TEMPLATE.md`, and framework conventions such as `[id]/page.tsx` or PascalCase components. Write the project's exceptions in its documentation.
5. Add a role with a dot: `build-registry.test.ts`, `rede.schema.json`.
6. Rename only the files in the task, with `git mv`. For a change of case only, rename in two steps, so Git records it on systems that ignore case.

Use `skills/file-naming-conventions/SKILL.md` for the commands.
