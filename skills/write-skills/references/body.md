# The Body of a Skill

An agent loads the whole `SKILL.md` when it chooses the skill, so every line costs context. Keep in it what the task always needs, and move the rest to files that the agent reads only when a step points to them.

## Layout

```text
commit-change/
├── SKILL.md      # the steps, loaded when the skill is used
├── references/   # details, loaded only when a step needs them
├── assets/       # files to copy into the project, such as templates
└── scripts/      # scripts to run
```

`references/`, `assets/` and `scripts/` are optional (DOC-16).

## Sections

In this order (DOC-14):

1. **`#` title** and one short paragraph: what the skill is for, and the standard it applies.
2. **The requirement block**, which `pnpm sync:skills` copies from the standard between the `famiglio:requirements` markers (ADR 0007). Never write or edit it by hand.
3. **`## Steps`**, a numbered list.
4. **Optional sections** for a second task that shares the triggers, in the same style: `## Change a Skill`, `## Write a Commit Message`.
5. **`## References`**, a table with the columns **File** and **Read it to**, one row per file in `references/` (DOC-15).

Prerequisites, Verification and Troubleshooting are not sections: a prerequisite is the first step, and the check is the last one.

## Steps

- **Start with a bold action:** **Install**, **Write the configuration**, **Check**.
- **Give the exact command** in a fenced code block, ready to run.
- **Cite the requirement** that the step applies: "Read `git diff` before you commit (QC-5)." Never restate the rule (DOC-5).
- **Name other skills** by name: "the `write-standards` skill".
- **End with a check** that proves the result, such as `pnpm lint:skills`.
- **One action per step.** Split a step that needs "then" twice.

## References

- **One topic per file** (DOC-15), named after the topic: `description.md`, `local-review.md`.
- **No frontmatter.** Start with one `#` title and a sentence that says when to read the file.
- **Link it from `SKILL.md`** with a relative path, such as `references/body.md`. `pnpm lint:skills` fails when a file in `references/` is not linked. An agent never finds a file that nothing links.
- **One level deep.** A reference does not send the agent to a third file for the same task.

## Assets and scripts

- **`assets/`** holds files to copy, named with their final name (`lefthook.yml`) or as `<name>.template.<ext>`. Never name one `SKILL.md`: an agent would load it as a skill (DOC-16).
- **`scripts/`** holds scripts that a step runs. A script says what it needs, prints a clear error, and exits non-zero when it fails.
