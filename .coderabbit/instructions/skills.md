---
id: skills
name: Skills
paths:
  - 'skills/**'
---

Skills are the steps of one task, derived from one standard (ADR 0006). They
ship in the agent plugin, so other projects run them. Check that:

- `SKILL.md` has the Agent Skills frontmatter: `name` (the folder name, an
  imperative verb and an object in kebab-case), a `description` that says what
  the skill does and when to use it, `license`, `metadata.author: famiglio`
  and `metadata.standard` naming the source standard.
- The source standard lists the skill in its `skills` field.
- The skill cites requirement IDs (such as DOC-3) instead of restating the
  rules in its own words (DOC-5). Flag any rule that is written out but not
  in the standard.
- The steps are numbered, in the order an agent runs them, and each step can
  be checked.
- Every file in `references/` is linked from `SKILL.md`, and every relative
  link resolves.
- No step runs a command that is destructive, sends data outside the
  repository, or skips hooks or checks without saying so.
