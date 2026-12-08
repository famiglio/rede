---
id: standards
name: Standards
paths:
  - 'standards/**'
---

Standards are the only source of truth for Famiglio conventions (ADR 0006).
Check each one against `standards/documentation.md` (DOC-1 to DOC-5) and the
template in `skills/write-standards/references/template.md`:

- The frontmatter has `id` (the file name), `title` (the same text as the `#`
  heading), a one-sentence `summary`, a unique `prefix`, `labels`, `skills`
  and `status` (`draft`, `adopted` or `deprecated`).
- The sections are Decision, Why, Requirements and Adopt it, then Examples,
  Exceptions and Related when needed, in that order.
- Each requirement is one line: `- **PREFIX-N** (level) text`, with the
  level `must`, `must not`, `should`, `should not` or `may`.
- Requirement IDs are never renumbered or reused. A removed requirement
  leaves a gap. Flag any change that shifts the numbers.
- A requirement states one rule that can be checked. Steps and commands
  belong in a skill, not in a standard.
- The standard is named after its topic with nouns, not after an action.
- The same rule is not written in another standard. Suggest a link instead.
- Every skill listed in `skills` exists and declares
  `metadata.standard: <id>`.

`pnpm lint:standards` checks the structure. Focus the review on whether the
requirements are clear, testable and consistent with the other standards and
the ADRs.
