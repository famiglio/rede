---
name: writing-docs
description: Write and maintain the documentation of a project in docs/ - an index, the architecture, installation, releasing, decisions in docs/adr/, and docs/standards/, which records the Famiglio standards the project applies and what it changes - with a short README that links to it. Use when creating or reorganizing docs/, documenting a change to the architecture or the release process, or recording how a project departs from a standard.
license: MIT
metadata:
  author: famiglio
  category: workflow
---

# Writing Docs

Keep the documentation of a project in `docs/`, true to the code, and easy to find from the README.

## Prerequisites

- Read the existing `README.md`, `CONTRIBUTING.md`, and `docs/`, and keep what is still true.

## Procedure

1. **Keep the README short:** what the project is, how to install or try it, and links to `docs/` and `CONTRIBUTING.md`.

2. **Put the documents in `docs/`,** one topic per file, in kebab-case. Start with the ones the project needs:

   | File                   | Content                                                               |
   | ---------------------- | --------------------------------------------------------------------- |
   | `docs/README.md`       | The index: one line per document                                      |
   | `docs/architecture.md` | The parts of the project, how they fit together, and the checks       |
   | `docs/installation.md` | How to install, configure, and update it                              |
   | `docs/releasing.md`    | How versions and releases are made                                    |
   | `docs/adr/`            | The decisions that are hard to reverse (see the `writing-adrs` skill) |
   | `docs/standards/`      | The Famiglio standards the project applies, and what it changes       |

3. **Record the standards the project applies** in `docs/standards/README.md`: the list of standards, or a sentence such as "This project applies every standard of rede without changes." When the project departs from a standard, write the difference and the reason next to it, in `docs/standards/<id>.local.md`, or in an ADR when the choice is hard to reverse. Never change the copy of a standard itself: it is replaced when the standard is updated.

4. **Write for the reader of each document.** Give the commands to copy, say what they do, and check every command and path against the repository. Link to the code instead of copying it.

5. **Update the docs in the same pull request** as the change they describe.

6. **List every document in `docs/README.md`,** and link the README to it.

## Verification

```bash
git ls-files docs
```

Every file is listed in `docs/README.md`, and every command and path in the documents exists.
