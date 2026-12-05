---
name: writing-commit-messages
description: Write a commit message in the Conventional Commits format that the repository's Commitlint and czg configuration accept. Use before every commit, when a commit message is rejected, or when choosing a commit type, scope, or emoji.
license: MIT
metadata:
  author: famiglio
  category: workflow
---

# Conventional Commit Messages

Write commit messages that follow the repository's rules, so Commitlint accepts them and tools can build changelogs from them.

## Prerequisites

- Know what the commit changes. Read `git diff --cached`.

## Procedure

1. **Read the rules of the repository.** Look for `commitlint.config.*`, `.commitlintrc*`, or a `commitlint` field in `package.json`, and for `cz.config.*` or `.czrc`. Read the presets they extend. The repository's rules win over the defaults below.
2. **Choose the type:**

   | Type       | Emoji | Use it for                                      |
   | ---------- | ----- | ----------------------------------------------- |
   | `feat`     | ✨    | A new feature                                   |
   | `fix`      | 🐛    | A bug fix                                       |
   | `docs`     | 📖    | Documentation only                              |
   | `style`    | 🎨    | Formatting, with no change in meaning           |
   | `refactor` | 🧹    | A code change that is not a feature or a fix    |
   | `perf`     | 🚀    | A performance improvement                       |
   | `test`     | 🧪    | Tests                                           |
   | `build`    | 📦    | The build system or dependencies                |
   | `ci`       | 🤖    | CI configuration and scripts                    |
   | `chore`    | ♻️    | Other changes that do not touch source or tests |
   | `revert`   | 🔙    | Undoing an earlier commit                       |

3. **Choose the scope, or leave it out.** Use only a scope that `scope-enum` allows. `@famiglio/commitlint-config` allows `release` and the names of the workspace packages, so a single-package repository has no scope other than `release`.
4. **Write the summary.** Use the imperative, start with a lowercase letter, and leave out the final period: `add a dry-run flag`, not `Added a dry-run flag.`.
5. **Add the emoji only if the configuration asks for it**, for example `useEmoji: true` in `cz.config.*`. Put it after the colon, and use the one in the table: `feat: ✨ add a dry-run flag`.
6. **Respect the lengths.** `@famiglio/commitlint-config` allows 72 characters in the header and 100 in each line of the body and footer.
7. **Add a body when the reason is not obvious.** Separate it from the header with a blank line.
8. **Mark breaking changes** with `!` before the colon, and explain them in a `BREAKING CHANGE:` footer. Reference issues in the footer, such as `Closes #42`, only when the commit really closes them.

## Verification

Check the message before you commit:

```bash
printf '%s\n' "feat: ✨ add a dry-run flag" | pnpm exec commitlint
```

Check the last commit:

```bash
pnpm exec commitlint --last --verbose
```

Both commands print `found 0 problems` when the message is valid.
