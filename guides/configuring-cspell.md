---
id: configuring-cspell
description: 'Find spelling mistakes in code and documentation.'
labels: [tooling, documentation, quality]
---

# CSpell

> Find spelling mistakes in code and documentation.

---

## Purpose

[CSpell](https://cspell.org/) finds typos before your readers do. `@famiglio/cspell-config` adds shared dictionaries for code and technical terms, so you do not teach CSpell the same words in every project.

## Prerequisites

- The project has a `package.json`.

## Dependencies

- `cspell` 10
- Optional: `@famiglio/cspell-config`

---

## Install it

### Correct way

With the spellbook configs:

```bash
pnpm dlx @famiglio/sbx init cspell
```

By hand:

```bash
pnpm add -D @famiglio/cspell-config cspell
mkdir -p .config/cspell && touch .config/cspell/project-words.txt
```

`.config/cspell.yaml`:

```yaml
$schema: https://raw.githubusercontent.com/streetsidesoftware/cspell/main/cspell.schema.json
version: '0.2'

import:
  - '@famiglio/cspell-config'

dictionaryDefinitions:
  - name: project-words
    path: './cspell/project-words.txt'
    addWords: true

dictionaries:
  - project-words

ignorePaths:
  - '.config/cspell/**'
```

### Bad way

Removing the `project-words` dictionary when you change the configuration. Your words then stop working.

## Choose the languages

### Correct way

| Languages           | Import                                           |
| ------------------- | ------------------------------------------------ |
| English             | `@famiglio/cspell-config`                        |
| English and Italian | `@famiglio/cspell-config/configs/recommended-it` |
| English and Spanish | `@famiglio/cspell-config/configs/recommended-es` |
| English and French  | `@famiglio/cspell-config/configs/recommended-fr` |
| English and German  | `@famiglio/cspell-config/configs/recommended-de` |
| All five            | `@famiglio/cspell-config/configs/polyglot`       |

### Bad way

Adding Italian words to the project dictionary one by one.

## Handle an unknown word

### Correct way

| The word is                      | What to do                                                 |
| -------------------------------- | ---------------------------------------------------------- |
| Misspelled                       | Fix it                                                     |
| A correct name or technical term | Add it to `.config/cspell/project-words.txt`, one per line |
| Correct, but used in one file    | Add a `cspell:ignore` comment with the word to that file   |

### Bad way

- Adding a misspelled word to the dictionary to make the check pass.
- Changing test data to please the spelling check.

---

## Examples

```bash
pnpm exec cspell --no-progress .
pnpm exec cspell trace --only-found word
```

The second command shows which dictionary contains a word.

---

## Verification

```bash
pnpm exec cspell --no-progress --validate-directives .
```

It finds no unknown words.

## Troubleshooting

| Problem                                  | Solution                                                          |
| ---------------------------------------- | ----------------------------------------------------------------- |
| A file is not checked                    | Look in `ignorePaths` and `.gitignore`.                           |
| A Git hook reports `No files found`      | Add `--no-must-find-files` to the command.                        |
| The editor and the command line disagree | Set `cSpell.import` to `.config/cspell.yaml` in VS Code settings. |

## Related

- [The .config folder](./using-dot-config.md): Put tool configuration in one folder, so the root of the repository stays short.
- [EditorConfig](./configuring-editorconfig.md): Give everyone the same indentation and line endings in any editor.
