---
id: documentation
title: Documentation
summary: Conventions live once, in standards with citable requirements, and hard-to-reverse decisions are recorded in ADRs.
prefix: DOC
labels: [documentation, workflow]
skills: [write-standards]
status: draft
---

# Documentation

## Decision

Famiglio writes each convention once, in a standard for people, with
numbered requirements that skills, reviews and other documents cite instead
of copying. Decisions that are hard to reverse are recorded in architecture
decision records (ADRs).

## Why

A rule written in several places drifts: one copy is updated, the others are
not, and people and agents follow different versions. A requirement with a
stable ID can be cited in a skill step, a review comment or a commit without
restating it. An ADR keeps the reasons for a decision after the people who
made it have moved on, so nobody undoes it by accident.

## Requirements

### Standards

- **DOC-1** (must) A convention for people lives in one standard in
  `standards/`, named after its topic with nouns. Other documents and skills
  link to it instead of copying it.
- **DOC-2** (must) A standard follows the template: frontmatter, then
  Decision, Why, Requirements and Adopt it, and Examples, Exceptions and
  Related when they are needed.
- **DOC-3** (must) Each requirement has an ID made of the standard's prefix
  and a number, and one level: `must`, `must not`, `should`, `should not` or
  `may`.
- **DOC-4** (must not) Renumber or reuse a requirement ID. A removed
  requirement leaves a gap.
- **DOC-5** (must) A skill names its source standard in `metadata.standard`
  and cites requirement IDs instead of restating the rules.

### Decision records

- **DOC-6** (must) A decision that is hard to reverse is recorded in an ADR in
  `docs/adr/`, named `NNNN-short-title.md` and numbered in order.
- **DOC-7** (must) An ADR has a status, a date, a link to its issue, and the
  sections Context, Decision, Consequences and Alternatives considered.
- **DOC-8** (must not) Rewrite the decision of an accepted ADR. A new ADR
  supersedes it, and both link to each other.

### Writing

- **DOC-9** (should) Write for people, in plain English: short sentences, the
  active voice, and one idea per paragraph.
- **DOC-10** (must) Relative links between documents resolve.

## Adopt it

- Write and change standards with the `write-standards` skill. It holds the
  template.
- `pnpm lint:standards` checks DOC-2 to DOC-5 and DOC-10 for standards and
  skills. `pnpm lint:check` runs it, with ESLint for Markdown and CSpell.
- Copy the structure of an existing ADR in `docs/adr/` for a new one.

## Examples

Good, a skill step that cites a requirement:

    2. Run the fixers, then read `git diff` before you commit (QC-5).

Bad, a skill step that restates it:

    2. Run the fixers. Fixers can change files you did not edit, so always
       read the whole diff before committing anything.

## Exceptions

A README, a changelog or a guide for one project can explain a convention in
its own words, as long as it links to the standard.

## Related

- [ADR 0006](../docs/adr/0006-standards-first-model.md): why standards are
  the source and skills are derived from them.
