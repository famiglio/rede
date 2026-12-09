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

<!-- famiglio:requirements:start documentation -->
<!-- Copied from the documentation standard by `pnpm sync:skills`. Do not edit. -->

- **DOC-1** (must) A convention for people lives in one standard in `standards/`, named after its topic with nouns. Other documents and skills link to it instead of copying it.
- **DOC-2** (must) A standard follows the template: frontmatter, then Decision, Why, Requirements and Adopt it, and Examples, Exceptions and Related when they are needed.
- **DOC-3** (must) Each requirement has an ID made of the standard's prefix and a number, and one level: `must`, `must not`, `should`, `should not` or `may`.
- **DOC-4** (must not) Renumber or reuse a requirement ID. A removed requirement leaves a gap.
- **DOC-5** (must) A skill names its source standard in `metadata.standard` and cites requirement IDs instead of restating the rules.
- **DOC-6** (must) A decision that is hard to reverse is recorded in an ADR in `docs/adr/`, named `NNNN-short-title.md` and numbered in order.
- **DOC-7** (must) An ADR has a status, a date, a link to its issue, and the sections Context, Decision, Consequences and Alternatives considered.
- **DOC-8** (must not) Rewrite the decision of an accepted ADR. A new ADR supersedes it, and both link to each other.
- **DOC-9** (should) Write for people, in plain English: short sentences, the active voice, and one idea per paragraph.
- **DOC-10** (must) Relative links between documents resolve.
- **DOC-17** (must) Keep project documentation — root and workspace `README.md` files, community files (`CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`), `LICENSE` copyright metadata, and `docs/` outside `docs/standards/` and `docs/adr/` — accurate and in sync with the manifests, workflows and code.
- **DOC-18** (must not) Edit copied standards in `docs/standards/` (AG-8), accepted ADRs in `docs/adr/` (DOC-8), or generated changelogs in `CHANGELOG.md` (RL-5) during a documentation audit.
- **DOC-11** (must) A skill holds the steps of one task. A convention with no steps to run lives only in its standard, and has no skill.
- **DOC-12** (must) A skill is named with an imperative verb and its object, in kebab-case, in at most 64 characters, and its folder has the same name.
- **DOC-13** (must) A skill's `description` says what the skill does, then "Use when" and the requests, files, commands or errors that should load it, in at most 1024 characters.
- **DOC-14** (must) `SKILL.md` has a `#` title, one short paragraph on what the skill is for, and a `## Steps` numbered list. Each step starts with a bold action and gives the exact commands.
- **DOC-15** (should) `SKILL.md` stays under 500 lines. Details go in `references/`, one topic per file, each linked from the `## References` table of `SKILL.md`.
- **DOC-16** (must) Files to copy go in `assets/` and scripts to run go in `scripts/`. No file in a skill other than its own `SKILL.md` is named `SKILL.md`.

<!-- famiglio:requirements:end -->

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
