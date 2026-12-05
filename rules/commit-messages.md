---
description: Write commit messages in the Conventional Commits format, following the repository's Commitlint and czg configuration.
trigger: always_on
---

# Conventional Commit Messages

Write every commit message in the format that the repository's Commitlint and czg configuration require.

## Rules

1. Before writing a message, read `commitlint.config.*` and `cz.config.*`, and the presets they extend. Their rules win over these defaults.
2. Use the format `<type>(<scope>): <summary>`. Use a type that `type-enum` allows, and a scope only if `scope-enum` allows it.
3. Write the summary in the imperative, starting with a lowercase letter, without a final period, and within the header length limit.
4. Add the type's emoji after the colon only when the czg configuration sets `useEmoji: true`.
5. Mark breaking changes with `!` and a `BREAKING CHANGE:` footer.
6. Never bypass the `commit-msg` hook with `--no-verify`.

Use `skills/writing-commit-messages/SKILL.md` for the types, emoji, and verification commands.
