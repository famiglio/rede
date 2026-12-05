---
name: set-up-standards
description: Install the rede standards in a project - ask the user which ones (all, a section, or a list), copy them to docs/standards/ with links that work outside rede, keep their labels in .config/standards/labels.txt, and list them in docs/standards/README.md. Use when a project adopts the Famiglio standards, adds or updates some of them, or asks which standards it follows.
license: MIT
metadata:
  author: famiglio
  category: workflow
---

# Set Up Standards

Copy the rede standards that the user chooses into `docs/standards/` of the project, and list them in its index.

## Prerequisites

- Find the plugin folder: it is two folders above the folder of this skill. Its `standards/README.md` lists every standard by section, its `.config/standards/labels.txt` lists the labels that the standards use, and its `plugin.json` holds the rede version.
- Read what the project has: `docs/standards/README.md`, the standards in `docs/standards/`, the labels in `.config/standards/labels.txt`, and the `*.local.md` files that record its differences.

## Procedure

1. **Ask the user which standards to install,** and wait for the answer. Offer:
   - all the standards;
   - one or more sections of the index: Workflow, Agents and documentation, Code, Security, Tools;
   - a list of standards. Suggest the ones that match the files of the project, such as ESLint for `eslint.config.js`, or uv for `pyproject.toml`.

   Say which ones the project already has: installing them again updates them. Never choose for the user.

2. **Copy each chosen standard without changes** from `<plugin>/standards/<id>.md` to `docs/standards/<id>.md`. Replace an older copy. Never change or delete a `*.local.md` file.

3. **Make the links work in the project.** The standards link to the skills and rules of rede with relative paths. Point them to the rede release instead:

   ```bash
   base="https://github.com/famiglio/rede/blob/rede--v<version>"
   sed -i -e "s#](\.\./skills/#](${base}/skills/#g" -e "s#](\.\./rules/#](${base}/rules/#g" docs/standards/ < id > .md
   ```

   On macOS, write `sed -i ''`. A link to a standard that the project does not have, such as `./write-adrs.md`, gets the same base: `${base}/standards/write-adrs.md`.

4. **Set up the labels** in `.config/standards/labels.txt`, one per line, sorted. Without the file, copy the one of the plugin. With it, keep every label of the project, and add the labels of the plugin that are missing:

   ```bash
   sort -u .config/standards/labels.txt -o .config/standards/labels.txt < plugin > /.config/standards/labels.txt
   ```

   Never remove a label: the project's own standards may use it. Every label in the `labels` of an installed standard must be in the file.

5. **List the standards in `docs/standards/README.md`.** Write the rede version, then one line per standard, in the sections of the rede index, with its title, link, and description. Keep the lines about `*.local.md` differences (see the `write-docs` skill). Link the file from `docs/README.md`.

6. **Run the formatter and the checks of the project,** such as `pnpm lint:fix` and `pnpm lint:check`. When the spelling check fails on words from the standards, add them to the project's dictionary.

## Verification

```bash
ls docs/standards
cat .config/standards/labels.txt
grep -n '](\.\./' docs/standards/*.md
```

Every chosen standard is in `docs/standards/` and in its README, and `grep` prints nothing. Every label of an installed standard is in `.config/standards/labels.txt`. Every link to `./<id>.md` names a file in `docs/standards/`.
