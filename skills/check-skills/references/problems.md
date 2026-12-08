# Problems Reported by lint-skills

Read this when `lint-skills.ts` prints a problem. Each line reads `file:line message`. The fix follows the documentation standard and the skill template of the `write-skills` skill.

## Folder and frontmatter

| Message                                                             | Fix                                                                                              |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `Missing SKILL.md.`                                                 | Every folder in the skills folder is a skill: add its `SKILL.md`, or move the folder out.        |
| `The folder name must be kebab-case, at most 64 characters.`        | Rename the folder to an imperative verb and its object: `commit-change` (DOC-12).                |
| `Missing YAML frontmatter.` / `The frontmatter is not closed.`      | Start `SKILL.md` with a `---` line, the fields, and a closing `---` line.                        |
| `The frontmatter is not a mapping.` / `Invalid frontmatter: …`      | Fix the YAML. Quote a `description` that contains `: `.                                          |
| `"name" must be "<folder>", the folder name.`                       | Set `name` to the folder name.                                                                   |
| `"description" must be a non-empty string.`                         | Write what the skill does, then "Use when" and its triggers (DOC-13).                            |
| `"description" must say "Use when …" to name its triggers.`         | Add "Use when" and the requests, files, commands or errors that should load the skill.           |
| `"description" must be at most 1024 characters.`                    | Shorten it. Move the details to the body.                                                        |
| `"license" must be "<id>".` / `"metadata.author" must be "<name>".` | Set the values that the project requires. They are checked only with `--license` and `--author`. |
| `"metadata.standard" must name the source standard.`                | Add `metadata.standard: <id>`, the standard whose requirements the skill applies (DOC-5).        |

## Sections and references

| Message                                          | Fix                                                                                       |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| `Missing the "#" heading.`                       | Add a `#` title after the frontmatter: the name in title case (DOC-14).                   |
| `Missing the "## Steps" section.`                | Write the steps as a numbered list under `## Steps` (DOC-14).                             |
| `Missing the "## References" section.`           | The skill has a `references/` folder: list each file in a `## References` table (DOC-15). |
| `references/<file> is not linked from SKILL.md.` | Link the file from a step or the References table, or delete it if nothing needs it.      |

## Links to the standards

| Message                                                   | Fix                                                                                                    |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `The standard "<id>" does not exist.`                     | Fix `metadata.standard`, or write the standard first with the `write-standards` skill.                 |
| `"skills" must list "<name>", which names this standard.` | Add the skill to the `skills` list in the standard's frontmatter.                                      |
| `The skill "<name>" does not exist.`                      | The standard lists a skill that is missing: write it, or remove it from the list.                      |
| `The skill "<name>" names the standard "<id>".`           | The skill and the standard disagree: list the skill only in the standard named by `metadata.standard`. |
| `Missing the requirement block of <file>. …`              | Run `pnpm sync:skills`, or `sync-skills.ts` in a project, to copy the requirements (ADR 0007).         |
| `The requirement block differs from <file>. …`            | The standard changed, or the block was edited: run `pnpm sync:skills`. Never edit the block.           |

## Citations and links

| Message                          | Fix                                                                                                         |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `<ID> does not exist in <file>.` | Cite an ID that exists, or add the requirement to the standard. IDs with an unknown prefix are not checked. |
| `Broken link: <target>`          | Fix the relative path, or create the linked file (DOC-10).                                                  |
