---
id: configuring-czg
description: 'Answer a few questions and get a commit message in the right format.'
labels: [tooling, git]
---

# czg

> Answer a few questions and get a commit message in the right format.

---

## Purpose

With [czg](https://cz-git.qbb.sh/cli/), you do not have to remember the types, the scopes, or the emoji. `@famiglio/cz-config` asks the same questions in every Famiglio project, and its answers pass `@famiglio/commitlint-config`.

## Prerequisites

- You have staged your changes.

## Dependencies

- `czg` 1
- Optional: `@famiglio/cz-config`

---

## Install it

### Correct way

With the spellbook configs:

```bash
pnpm dlx @famiglio/sbx init czg
```

By hand:

```bash
pnpm add -D @famiglio/cz-config czg
```

`cz.config.mjs`:

```js
export { default } from '@famiglio/cz-config';
```

To add the emoji to the messages:

```js
import { definePrompt } from 'czg';
import { config } from '@famiglio/cz-config';

export default definePrompt({
  ...config,
  useEmoji: true,
});
```

### Bad way

- Different types or limits in czg and in [Commitlint](./configuring-commitlint.md). czg then writes messages that Commitlint rejects.
- Installing the npm `commitizen` package (cz-cli) next to czg. It adds a second prompt and a `cz` command, the same name as the release tool [commitizen on PyPI](./versioning-with-commitizen.md).

## Write a message

### Correct way

Run `pnpm commit`, choose the type and the scope, and write a short summary. To start a new line in the body, type `|`.

`pnpm exec czg :fd` commits `docs: fix typos` without any question.

### Bad way

Running it in CI or from an agent. It needs someone to answer its questions.

---

## Examples

`package.json`:

```json
{
  "scripts": {
    "commit": "czg"
  }
}
```

---

## Verification

```bash
pnpm exec czg --version
```

Then make a commit with `pnpm commit`, and check that Commitlint accepts the message.

## Troubleshooting

| Problem                                  | Solution                                                                                        |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------- |
| czg says that there is nothing to commit | Stage your changes first.                                                                       |
| Commitlint rejects the scope             | Choose a scope from the list, or leave it empty.                                                |
| Commitlint rejects the message           | Use the same types and limits in both configurations.                                           |
| `cz` runs the wrong commitizen           | npm and PyPI both install `cz`. Run `pnpm commit` for the prompt, and `uv run cz` for releases. |

## Related

- [Commitlint](./configuring-commitlint.md): Reject commit messages that do not follow the project's format.
- [Conventional commits](./writing-commit-messages.md): Write commit messages in one format that people and tools can read.
