---
description: Name package.json scripts action:target:modifier, ending in check or fix, keep them sorted, and name files under scripts/ in kebab-case.
trigger: glob
globs: '**/package.json, **/scripts/**'
---

# Script Names

## Rules

1. Name `package.json` scripts `action[:target][:modifier]`, in lowercase, with `:` between parts and `-` inside a part: `lint:fix`, `build:registry:check`.
2. End with the modifier: `check` reads only and fails on errors, `fix` changes files, `watch` keeps running. Use `lint:check` and `format:check` for read-only checks.
3. Group the static checks under `lint:`: `lint:spelling`, `lint:types`, not `spellcheck` or `typecheck`. Use full words: `spelling`, not `spell`.
4. Keep the usual names `build`, `dev`, `start`, and `test`, and lifecycle scripts such as `prepare`. Never name a script like a pnpm command, such as `install`, `publish`, or `version`.
5. Keep the `scripts` object sorted alphabetically.
6. Name files under `scripts/` in lowercase kebab-case with a lowercase extension: `build-registry.ts`. No `:`, `_`, spaces, or uppercase letters.
7. Never change what an existing script does just to rename it. Update the workflows, hooks, and documents that call it.

Use `skills/scripts-naming-conventions/SKILL.md` for the checks.
