---
name: file-naming-conventions
description: Name files and folders in lowercase kebab-case, keep standard and tool-required names, and rename safely with git mv, including case-only renames. Use when creating, renaming, or reviewing file and folder names.
license: MIT
metadata:
  author: famiglio
  category: workflow
---

# File Names

Predictable names work the same on Linux, macOS, and Windows, and are easy to find.

## Procedure

1. **Read the project's documented exceptions** first, such as PascalCase React components or Next.js route folders.

2. **Name new files and folders in lowercase kebab-case,** with a lowercase extension: `parse-config.ts`, `release-npm.md`, `check-code-quality.yml`. Add a role with a dot: `parse-config.test.ts`.

3. **Keep the standard and required names:**

   | Kind                  | Examples                                                                    |
   | --------------------- | --------------------------------------------------------------------------- |
   | Standard files        | `README.md`, `LICENSE`, `CHANGELOG.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md` |
   | Agent files           | `AGENTS.md`, `CLAUDE.md`, `SKILL.md`                                        |
   | Tool files            | `Dockerfile`, `Makefile`, `.github/PULL_REQUEST_TEMPLATE.md`                |
   | Framework conventions | `app/[id]/page.tsx`, `+page.svelte`                                         |

4. **Rename with `git mv`,** and update every import and link to the file. For a change of case only, use two steps:

   ```bash
   git mv Foo.ts foo.tmp.ts
   git mv foo.tmp.ts foo.ts
   ```

5. **Rename only what the task covers.** Report other names to the user instead of renaming them.

## Verification

```bash
git ls-files | grep -E '[A-Z_ ]' \
  | grep -vE '(^|/)(README|LICENSE|CHANGELOG|AGENTS|CLAUDE|CONTRIBUTING|CODE_OF_CONDUCT|SECURITY|SKILL)(\.md)?$|(^|/)(Dockerfile|Makefile)$|^\.github/(ISSUE_TEMPLATE|PULL_REQUEST_TEMPLATE)' \
  || echo "No unexpected names."
```

Check each remaining name against the project's exceptions.
