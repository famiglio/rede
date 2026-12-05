---
description: Keep Git commits atomic, stage explicit paths, exclude secrets, protect shared history, and preserve hooks.
trigger: always_on
---

# Atomic Git Commit Workflow

Commit one logical, verified change at a time, and follow
`rules/writing-commit-messages.md` for the message.

## Rules

1. Keep one logical change per commit; do not bundle unrelated refactors, formatting
   sweeps, and features.
2. Stage explicit paths or hunks (`git add <path>` or `git add -p`). Do not run
   `git add -A` or `git add .` without first reviewing every path in `git status --short`.
3. Never stage `.env*`, credentials, generated outputs such as `dist/`, or temporary
   debug files.
4. Protect shared history. Do not amend or force-push commits already on `main` or
   `release/*` without explicit maintainer approval.
5. Preserve Git hooks; do not use `--no-verify` unless explicitly approved.

Use `skills/committing-changes/SKILL.md` for the step-by-step staging and verification sequence.
