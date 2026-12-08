# The Prompt

| Part             | Behavior                                                                                                                                                                                       |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Types            | `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`, `ci`, `build`, `revert`, each with its emoji and description.                                                             |
| Emoji            | Shown in the list, but left out of the message unless `useEmoji: true`.                                                                                                                        |
| Scopes           | `release` and the names of the workspace packages, found by asking the package manager (pnpm, Yarn, npm or Bun). Several can be selected, joined with `,`. A custom or empty scope is allowed. |
| Header           | At most 72 characters.                                                                                                                                                                         |
| Body             | Type `\|` to start a new line.                                                                                                                                                                 |
| Breaking changes | Asked for `feat` and `fix` only.                                                                                                                                                               |
| Issues           | An optional footer that closes issues, such as `closed: #31, #34`.                                                                                                                             |
| Alias            | `pnpm exec czg :fd` commits `docs: fix typos` without questions.                                                                                                                               |
| Theme            | Purple highlights, ANSI 256-color 135 (`#af5fff`).                                                                                                                                             |
| AI               | Off.                                                                                                                                                                                           |
