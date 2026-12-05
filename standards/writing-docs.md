---
id: writing-docs
description: 'Document a project in docs/, and record how it applies the standards.'
labels: [documentation]
---

# Project docs

> Document a project in docs/, and record how it applies the standards.

---

## Purpose

Standards are the same for every Famiglio project. The docs of a project say how that project works, and which standards it applies or changes, and why.

## Prerequisites

- A repository with a README.

## Dependencies

- None

---

## Organize the docs

### Correct way

A short README that links to `docs/`, with one document per topic: `architecture.md`, `installation.md`, `releasing.md`, and decisions in `docs/adr/`, all listed in `docs/README.md`.

### Bad way

One long README with everything. Readers scroll past what they need, and nobody updates it.

## Record the standards

### Correct way

List the standards the project applies in `docs/standards/README.md`. Write each difference, with its reason, in `docs/standards/<id>.local.md` or in an ADR.

### Bad way

Editing the copy of a standard in the project. The next update replaces it, and the reason is lost.

## Keep the docs true

### Correct way

Change the docs in the same pull request as the code, and check every command and path.

### Bad way

Writing the docs once, after the release. They describe a project that no longer exists.

---

## Examples

```markdown
# Standards

This project applies every standard of rede without changes, except:

- Script names, in `naming-scripts.local.md`: the `build` scripts keep the names that Turborepo needs.
```

---

## Verification

```bash
git ls-files docs
```

Every document is listed in `docs/README.md`.

## Troubleshooting

| Problem                       | Solution                                                        |
| ----------------------------- | --------------------------------------------------------------- |
| A document repeats a standard | Link to the standard, and keep only what the project changes.   |
| Nobody finds a document       | List it in `docs/README.md`, and link the README to that index. |

## Related

- [Architecture decision records](./writing-adrs.md): Record why you made an important technical choice.
- [Standards](./writing-standards.md): Write a standard that explains a convention to people.
