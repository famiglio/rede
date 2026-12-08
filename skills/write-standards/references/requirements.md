# Requirements and IDs

## Format

Each requirement is one list item in the Requirements section:

```markdown
- **QC-4** (must not) Skip the hooks (`--no-verify`, `LEFTHOOK=0`), or turn
  off a check to make it pass.
```

- The ID is the standard's `prefix`, a hyphen, and a number, in bold.
- The level is in brackets: `must`, `must not`, `should`, `should not` or `may`.
- The text follows on the same line and can wrap onto indented lines.

`pnpm lint:standards` rejects a list item in Requirements that does not match this format, an ID with another prefix, and a repeated ID.

## Levels

| Level                   | Meaning                                                                       |
| ----------------------- | ----------------------------------------------------------------------------- |
| `must` / `must not`     | Always. A review blocks a change that breaks it.                              |
| `should` / `should not` | The default. Breaking it needs a reason, written in the pull request or code. |
| `may`                   | Allowed, not required. Use it to settle a recurring question.                 |

The _must_ requirements of the standards a project adopts go in the "Always" section of its `AGENTS.md`, so write them to stand on their own.

## Write a requirement

- **One rule per requirement.** "Stage explicit paths" and "never skip hooks" are two requirements.
- **Checkable.** A reviewer or a tool can tell whether a change follows it. Prefer "Tags start with `v`" to "Use consistent tags".
- **Short.** One or two lines. The reasons go in Why, the steps in a skill.
- **Concrete names.** Name the script, file or flag: `lint:check`, `CHANGELOG.md`, `--no-verify`.
- **Positive first.** Write what to do; use _must not_ for the few things that are never allowed.

## IDs are stable

- Number new requirements with the next free number, even if it leaves the list out of order after an edit.
- Never reuse or renumber an ID. A removed requirement leaves a gap.
- Rewording a requirement keeps its ID. A change of meaning keeps the ID only if everything that cites it still holds; otherwise remove it and add a new one.

## Citing IDs

Skills, reviews and other standards cite an ID instead of repeating the rule:

- in a skill step: "Read `git diff` before you commit (QC-5)."
- in a review: "issue (blocking): violates QC-4".

`pnpm lint:standards` (in standards) and `pnpm lint:skills` (in skills) report a cited ID that does not exist, when its prefix belongs to a standard. Other patterns such as `UTF-8` are ignored.
