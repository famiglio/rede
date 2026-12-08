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
8. **Link the standard.** Add the skill's name to the `skills` list in the standard's frontmatter.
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
