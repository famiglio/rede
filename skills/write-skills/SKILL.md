---
name: write-skills
description: Write a new Famiglio skill from a standard, or change an existing one - the imperative name and folder, the frontmatter and its "Use when" description, the numbered steps that cite requirement IDs, references, assets and scripts, and the check with the check-skills skill. Use when the user asks to add, write, rename, split or review a skill or its SKILL.md, to turn a standard into steps for agents, or when pnpm lint:skills reports a problem in skills/.
license: MIT
metadata:
  author: famiglio
  standard: documentation
---

# Write Skills

A skill holds the steps that apply one standard, for agents (ADR 0006). It follows the [Agent Skills specification](https://agentskills.io/specification): agents read only its name and description to choose it, then load `SKILL.md` and follow the steps. The rules stay in the standard; the skill cites their IDs.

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

1. **Check that it is a skill.** It needs steps to run, such as commands, files to write and checks (DOC-11). A convention with no steps lives only in its standard: use the `write-standards` skill instead.
2. **Find the source standard.** Read `standards/` and choose the one whose requirements the skill applies. If none covers the task, write that standard first with `write-standards`. Note the requirement IDs that the steps will cite (DOC-5).
3. **Name it** with an imperative verb and its object, in kebab-case: `commit-change`, `prepare-release` (DOC-12). Use the singular for one thing and `create-` for a task that makes a new file. Check that the name is free:

   ```sh
   ls skills/
   ```

   The rules for names are in [references/description.md](references/description.md).

4. **Copy the template.** Copy [references/template.md](references/template.md) to `skills/<name>/SKILL.md`, then delete its comment.
5. **Write the frontmatter.** `name` is the folder name. `description` says what the skill does, then "Use when" and the requests, files, commands and errors that should load it (DOC-13). Follow [references/description.md](references/description.md). `metadata.standard` is the source standard.
6. **Write the steps** as a numbered list. Start each step with a bold action, give the exact command in a code block, and cite the requirement ID that the step applies (DOC-14, DOC-5). Never restate a rule in your own words: if a step needs a rule that the standard does not have, add it to the standard. Follow [references/body.md](references/body.md).
7. **Move the details out.** Keep `SKILL.md` under 500 lines (DOC-15). Put long or optional details in `references/`, one topic per file, and list each file in the `## References` table. Put files to copy in `assets/` and scripts in `scripts/` (DOC-16).
8. **Link the standard.** Add the skill's name to the `skills` list in the standard's frontmatter, then copy the standard's requirements into the skill (ADR 0007):

   ```sh
   pnpm sync:skills
   ```

   It writes them between the `famiglio:requirements` markers, before `## Steps`. Never edit that block: change the standard and run the command again.

9. **Check** the skill:

   ```sh
   pnpm lint:skills
   pnpm run lint+fmt:check
   ```

   In a project, use the `check-skills` skill.

Compare with [references/examples.md](references/examples.md), which has a complete skill derived from a standard.

## Change a Skill

1. **Keep the name.** Skill names are frozen after the first release of the standards-first model, until 1.0 (ADR 0006). A rename after that goes in the release notes.
2. **Follow the standard.** When a requirement changes, find the skills that cite it and update their steps:

   ```sh
   grep -rn 'PREFIX-3' skills/
   ```

   Then copy the new text into every skill of the standard with `pnpm sync:skills`. `pnpm lint:skills` fails until you do.

3. **Split** a skill that does two independent tasks into two skills, each with its own name and description. Keep a second task in the same skill only when it shares the steps and the triggers, as `## Change a Skill` does here.
4. **Remove** a skill only in a release that lists the removal, and remove it from the `skills` list of its standard.
5. **Check** again with `pnpm lint:skills`.

## References

| File                                        | Read it to                                                              |
| ------------------------------------------- | ----------------------------------------------------------------------- |
| [template.md](references/template.md)       | Start a new skill, with every frontmatter field explained.              |
| [description.md](references/description.md) | Choose the name and write a description that loads the skill on time.   |
| [body.md](references/body.md)               | Write the steps, the References table, and the assets and scripts.      |
| [examples.md](references/examples.md)       | Compare with a complete skill derived from the quality-checks standard. |
