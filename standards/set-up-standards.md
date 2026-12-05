---
id: set-up-standards
description: 'Install the Famiglio standards that a project follows in its docs.'
labels: [documentation, famiglio]
---

# Installing the standards

> Install the Famiglio standards that a project follows in its docs.

---

## Purpose

When the standards are in the project, everyone reads the same version of them next to the code, and the project can record where it departs from them.

## Prerequisites

- The rede plugin is installed (see the [installation](https://github.com/famiglio/rede/blob/main/docs/installation.md)).
- You know which standards the project follows, or you want to follow all of them.

## Dependencies

- None

---

## Choose the standards

### Correct way

Install all the standards, or the sections and standards that match the project, such as the Workflow section and ESLint for a TypeScript library.

### Bad way

Installing standards for tools the project does not use. Readers cannot tell which ones apply.

## Keep the labels

### Correct way

Keep the labels of the standards in `.config/standards/labels.txt`, one per line. Add the labels of rede, and keep the ones of the project.

### Bad way

Replacing the file with the one of rede. The labels of the project's own standards disappear.

## Keep the copies unchanged

### Correct way

Copy each standard as it is, with its links pointed to the rede release. Write each difference in `docs/standards/<id>.local.md`, with its reason.

### Bad way

Editing a copy to match the project. The next update replaces it, and the difference is lost.

---

## Examples

```markdown
# Standards

This project applies these standards of [rede](https://github.com/famiglio/rede) 0.3.0.

## Workflow

- [Development workflow](./plan-work-in-issues.md): Plan work as GitHub issues and pull requests, so anyone can resume it.
```

---

## Verification

```bash
ls docs/standards
```

Every standard in the folder is listed in `docs/standards/README.md`.

## Troubleshooting

| Problem                     | Solution                                                             |
| --------------------------- | -------------------------------------------------------------------- |
| A link opens a missing page | Point it to the rede release, as the `set-up-standards` skill shows. |
| A standard is out of date   | Install it again. Your differences stay in the `*.local.md` files.   |
| A label is unknown          | Add it to `.config/standards/labels.txt`.                            |

## Related

- [Project docs](./write-docs.md): Document a project in docs/, and record how it applies the standards.
