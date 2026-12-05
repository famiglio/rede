---
description: Keep the repository easy to clone, set up, and understand - baseline files, pinned runtimes, a tidy root, and no committed build output.
trigger: always_on
---

# Repository Hygiene

## Rules

1. Keep `README.md` (purpose, prerequisites, setup, and checks), `LICENSE`, `.gitignore`, `.gitattributes`, and `.editorconfig` at the root.
2. Pin the runtime and the package manager, such as `.nvmrc`, `engines`, and `packageManager`, so computers and CI agree.
3. Never commit dependencies, build output, logs, local secrets, or system files, such as `node_modules/`, `dist/`, `coverage/`, `*.tsbuildinfo`, `*.log`, `.env.local`, or `.DS_Store`.
4. Keep the root tidy: put tool configuration in `.config/` when the tool supports it. Leave files where a tool requires them.
5. Keep agent entry files, such as `AGENTS.md` and `CLAUDE.md`, short, and link to the rules instead of copying them.
6. Do not create, move, or delete files outside the task. Report missing baseline files to the user instead.

Use `skills/auditing-repositories/SKILL.md` for the audit.
