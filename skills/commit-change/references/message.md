# Write a Commit Message

Read this before writing a commit message. The project's Commitlint and czg configurations win over these defaults (CM-1).

## Header

`<type>(<scope>): <summary>`, within 72 characters (CM-5):

- **Type:** one that `type-enum` allows and that matches the change (CM-2): `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore` or `revert`.
- **Scope:** only when `scope-enum` allows it (CM-3). With `@famiglio/commitlint-config`, the scopes are `release` and the workspace package names, so a project with one package has none.
- **Emoji:** the emoji of the type after the colon, only when `cz.config.*` sets `useEmoji: true` (CM-6). The commit-messages standard lists them, such as ✨ for `feat` and 🐛 for `fix`.
- **Summary:** in the imperative, starting with a lowercase letter, with no final period (CM-4).

## Body and footer

- **Body:** after a blank line, why the change was made, when it is not obvious (CM-8). Lines within 100 characters.
- **Breaking change:** `!` before the colon, and a `BREAKING CHANGE:` footer that says what users must do (CM-7).
- **Issues:** `Refs #N` in the footer. The pull request closes the issue, not the commit.
- **Trailers** such as `Co-Authored-By:` go last, after a blank line.

## Examples

```text
fix: 🐛 refuse to apply the settings from a stale checkout

The script read the ruleset file of the local checkout, so an old main
removed required checks. It now stops unless the checkout matches GitHub.

Refs #65
```

```text
feat!: ✨ remove the v1 manifest

BREAKING CHANGE: rename manifest.json to rede.json before you update.
```
