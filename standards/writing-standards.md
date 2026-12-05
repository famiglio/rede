---
id: writing-standards
description: 'Write a standard that explains a convention to people.'
labels: [agents, documentation]
---

# Standards

> Write a standard that explains a convention to people.

---

## Purpose

A standard explains one convention: what to do, why, and how to check it. People read the standard, and agents follow the skill of the same name, so both work the same way.

## Prerequisites

- The skill of the same topic exists.

## Dependencies

- None

---

## Structure a standard

### Correct way

Keep the fixed sections in order: Purpose, Prerequisites, Dependencies, one section per practice with a correct and a bad way, Examples, Verification, Troubleshooting, and Related.

### Bad way

Free-form pages. Readers cannot find the example or the check, and the standards check fails.

## Show what to do

### Correct way

Show the correct way and the bad way side by side, with the reason, and include a complete example in the page.

### Bad way

Linking to an example in another repository. The link breaks, or the example changes without the standard.

## Keep it in step

### Correct way

Change the standard in the same pull request as its skill or rule.

### Bad way

Changing only the skill. People and agents then follow two different conventions.

---

## Examples

```markdown
---
id: naming-files
description: 'Name files in lowercase, with hyphens between words.'
labels: [code, naming]
---

# File names

> Name files in lowercase, with hyphens between words.
```

---

## Verification

```bash
pnpm lint:standards
```

It passes, and the standard is listed in `standards/README.md`.

## Troubleshooting

| Problem                                           | Solution                                                                  |
| ------------------------------------------------- | ------------------------------------------------------------------------- |
| "the sections do not match"                       | Compare the `##` and `###` headings with the template, in the same order. |
| "description must match the text under the title" | Copy the description, without quotes, into the `> ` line.                 |
| A label is not accepted                           | Add it to `.config/standards/labels.txt` first.                           |

## Related

- [Agent skills](./writing-agent-skills.md): Write skills that agents choose at the right moment and follow without guessing.
- [Agent rules](./writing-agent-rules.md): Write rules that agents follow in every matching session.
