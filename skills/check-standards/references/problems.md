# Problems Reported by lint-standards

Read this when `lint-standards.ts` prints a problem. Each line reads `file:line message`. The fix follows the documentation standard and the standard template of the `write-standards` skill.

## Frontmatter

| Message                                                                         | Fix                                                                                                   |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `Missing YAML frontmatter.`                                                     | Start the file with a `---` line, the frontmatter fields, and a closing `---` line.                   |
| `The frontmatter is not closed.`                                                | Add the closing `---` line after the last field.                                                      |
| `The frontmatter is not a mapping.` / `Invalid frontmatter: …`                  | Fix the YAML: one `key: value` per line. Quote a value that contains `: `.                            |
| `The file name must be kebab-case.`                                             | Rename the file to lowercase words joined by hyphens: `git-commits.md`.                               |
| `"id" must be "<id>", the file name.`                                           | Set `id` to the file name without `.md`.                                                              |
| `"title" must be a non-empty string.` / `"summary" must be a non-empty string.` | Add the title, and a one-sentence summary.                                                            |
| `"prefix" must be 2 to 10 capital letters or digits.`                           | Choose a prefix such as `COMMITS` or `QC`, unique across the standards.                               |
| `"labels" must be a list of kebab-case names.`                                  | Write `labels: [git, workflow]`.                                                                      |
| `"skills" must be a list of skill names.`                                       | Write `skills: [commit-change]`, or `skills: []` when the standard has no steps to run.               |
| `"status" must be draft, adopted or deprecated.`                                | Use one of the three values. A new standard is `draft`.                                               |
| `The prefix <PREFIX> is already used by <file>.`                                | Choose another prefix for the newer standard. Never change the prefix of a standard that others cite. |

## Heading and sections

| Message                                              | Fix                                                                                                    |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `Missing the "#" heading.`                           | Add a `#` heading after the frontmatter, with the same text as `title`.                                |
| `The "#" heading must match "title".`                | Make the heading and `title` the same text.                                                            |
| `Missing the "## <Section>" section.`                | Add it. Decision, Why, Requirements and Adopt it are required (DOC-2).                                 |
| `Unknown section "<Section>".`                       | Use only Decision, Why, Requirements, Adopt it, Examples, Exceptions and Related. Steps go in a skill. |
| `Duplicate section "<Section>".`                     | Merge the two sections into one.                                                                       |
| `"<Section>" must come before "<Previous>".`         | Move the section into the template order.                                                              |
| `The "## Requirements" section has no requirements.` | Add at least one requirement.                                                                          |

Lines inside fenced code blocks are skipped, so an example can show a heading or a requirement without being checked.

## Requirements

| Message                                                                                    | Fix                                                                                                  |
| ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `A requirement must read "- **PREFIX-N** (must\|must not\|should\|should not\|may) text".` | Every list item in Requirements is a requirement: bold ID, level in brackets, then the text (DOC-3). |
| `<ID> must use the prefix <PREFIX>.`                                                       | Use the prefix of this standard. A requirement that belongs to another topic moves to that standard. |
| `Duplicate requirement ID <ID>.`                                                           | Give the newer requirement the next free number. Never renumber the existing ones (DOC-4).           |

## Citations and links

| Message                          | Fix                                                                                                           |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `<ID> does not exist in <file>.` | Cite an ID that exists, or add the requirement. IDs with an unknown prefix, such as `UTF-8`, are not checked. |
| `Broken link: <target>`          | Fix the relative path, or create the linked file (DOC-10).                                                    |
