---
name: writing-standards
description: Write and review a Famiglio standard - the page that explains one convention to people, with fixed sections, correct and bad ways, a working example, labels, and an entry in the index - and keep it in step with its skill and rule. Use when creating or changing a file in standards/, or when a skill or rule changes what it explains.
license: MIT
metadata:
  author: famiglio
  category: workflow
---

# Writing Standards

Write a standard that tells people what the convention is, why it exists, and how to check it, in the same words that agents follow.

## Prerequisites

- The skill of the same topic exists, or you write it in the same change (see the `writing-agent-skills` skill).

## Procedure

1. **Copy [the standard template](assets/standard.template.md)** to `standards/<name>.md`, with the same name as the skill.

2. **Fill in the frontmatter:**
   - `id`: the file name, without `.md`.
   - `description`: what the reader achieves, in one quoted sentence. Repeat it word for word in the `> ` line under the title.
   - `labels`: one or more labels from `.config/standards/labels.txt`. Add a label there first if none fits.

3. **Title it in sentence case,** after the topic, not the task: `# File names`, `# Agent skills`.

4. **Keep the sections in this order:** Purpose, Prerequisites, Dependencies, one section per practice with `### Correct way` and `### Bad way`, Examples, Verification, Troubleshooting, Related. Write "None" in a section that has nothing.

5. **Write for people.** Say why each practice matters, in plain words. Leave the agent's steps to the skill, and never contradict it.

6. **Include the example instead of linking to it.** Link only to other standards (`./<name>.md`), to skills (`../skills/<name>/SKILL.md`), and to rules (`../rules/<topic>.md`).

7. **List it in `standards/README.md`,** under the right section, with its description and links to its skill and rule:

   ```markdown
   - [File names](./naming-files.md): Name files in lowercase, with hyphens between words. ([skill](../skills/naming-files/SKILL.md), [rule](../rules/file-names.md))
   ```

8. **Update it with its skill and rule.** When a pull request changes a skill or a rule but not its standard, CI warns you.

## Verification

```bash
pnpm lint:standards
```

It fails when the frontmatter, the description line, the labels, the sections, the links, or the index entry do not match.
