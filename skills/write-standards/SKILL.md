---
name: write-standards
description: Write a new Famiglio standard in standards/ from the template, or change an existing one - the topic and prefix, the frontmatter, the Decision, Why and Requirements sections, requirement IDs, the skills derived from it, and the check with the check-standards skill. Use when the user asks to add, write, split, merge, deprecate or change a standard or one of its requirements, or when pnpm lint:standards reports a problem in standards/.
license: MIT
metadata:
  author: famiglio
  standard: documentation
---

# Write Standards

A standard is the single source of a Famiglio convention, written for people (ADR 0006). It says what Famiglio decided, why, and how to adopt it, as numbered requirements with stable IDs. Skills are derived from standards and cite those IDs; they never restate a rule in their own words.

## Steps

1. **Check the topic.** Read `standards/` first. If an existing standard covers the topic, change it instead (see below). A standard covers one topic that people look up, not one task: `git-commits`, not `commit-change` (DOC-1).
2. **Name it** after the topic, with nouns, in kebab-case: `error-handling.md`, `secrets.md`. Choose a `prefix` of 2 to 10 capital letters that no other standard uses: `grep -h '^prefix:' standards/*.md`.
3. **Copy the template.** Copy [references/template.md](references/template.md) to `standards/<id>.md`, then delete its comment (DOC-2).
4. **Fill in the frontmatter.** `id` is the file name, `title` matches the `#` heading, `summary` is one sentence, `status` is `draft` until the standard is reviewed.
5. **Write the sections** in the template order. Decision, Why, Requirements and Adopt it are required. What goes in each one is in [references/sections.md](references/sections.md). Write for people, in plain English (DOC-9).
6. **Write the requirements**, one per line: `- **PREFIX-N** (must) text` (DOC-3). Follow [references/requirements.md](references/requirements.md). Keep steps and commands out: they belong in the skills.
7. **Link the skills.** List the skills derived from the standard in `skills`. Each one declares `metadata.standard: <id>` and cites the IDs (DOC-5). Leave `skills: []` when the standard has no steps to run. Tool setup with a `@famiglio/*` package is covered by the `spellbook-*` skills: name them in Adopt it, do not write a skill for them.
8. **Check** the standard:

   ```sh
   pnpm lint:standards
   pnpm run lint+fmt:check
   ```

   In a project, use the `check-standards` skill.

Compare with [references/examples.md](references/examples.md), which has two complete standards.

## Change a Standard

1. **Never renumber a requirement** (DOC-4). A removed requirement leaves a gap, so references in skills, reviews and commits never point to a different rule. A new requirement takes the next free number.
2. **Change the meaning, not just the words?** Then search for the ID in the skills and update the steps that cite it:

   ```sh
   grep -rn 'PREFIX-3' skills/ standards/
   ```

3. **Split or merge** standards by moving requirements to the other standard under its prefix, as new IDs. Note the old IDs in Related so readers can follow them.
4. **Deprecate** a whole standard with `status: deprecated` and a line under Decision that names its replacement. Remove it only in a release that lists the removal.
5. **Check** again with `pnpm lint:standards`, then `pnpm lint:skills` if a cited ID or the `skills` list changed.

## References

| File                                          | Read it to                                                            |
| --------------------------------------------- | --------------------------------------------------------------------- |
| [template.md](references/template.md)         | Start a new standard, with every frontmatter field explained.         |
| [sections.md](references/sections.md)         | Decide what goes in Decision, Why, Adopt it, Examples and Exceptions. |
| [requirements.md](references/requirements.md) | Write requirements and IDs that skills and reviews can cite.          |
| [examples.md](references/examples.md)         | Compare with two complete standards: quality checks and releases.     |
