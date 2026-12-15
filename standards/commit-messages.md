---
summary: Every commit message follows Conventional Commits, so that people and tools can read the history.
status: draft
---

# Commit messages

Every commit message follows [Conventional Commits](https://www.conventionalcommits.org/). When all the messages have the same shape, people find a change quickly, and tools can choose the next version and write the changelog.

The same rules apply to the title of a pull request, because a squash merge turns it into the commit on `main`.

## Rules

### `conventional-format`

A message **must** start with a type, an optional scope, a colon and a summary: `<type>(<scope>): <summary>`.

**Why:** tools read the type and the scope from this exact shape.

Good:

```text
feat: add a dark theme
```

Bad:

```text
Added a dark theme
```

### `matching-type`

The type **must** be one of these, and it must match the change.

| Type       | Use it for                                           |
| ---------- | ---------------------------------------------------- |
| `feat`     | A new feature                                        |
| `fix`      | A bug fix                                            |
| `docs`     | Documentation only                                   |
| `style`    | Formatting that does not change what the code does   |
| `refactor` | A code change that is not a feature or a fix         |
| `perf`     | A change that makes the code faster                  |
| `test`     | Tests only                                           |
| `build`    | The build, or the dependencies                       |
| `ci`       | The CI workflows                                     |
| `chore`    | Anything else that does not change the code or tests |
| `revert`   | Undoing an earlier commit                            |

**Why:** a wrong type hides the change. Users never see a feature marked as `chore` in the changelog.

Good:

```text
fix: keep the theme after a reload
```

Bad:

```text
chore: keep the theme after a reload
```

### `listed-scope`

A scope **must** be in the list of the project's Commitlint configuration. If the project has no list, leave the scope out.

**Why:** when everyone invents scopes, the same part of the project gets three names.

Good, in a project that lists `button`:

```text
fix(button): show the focus ring
```

Bad, in a project with no list:

```text
fix(buttons-and-stuff): show the focus ring
```

### `imperative-summary`

The summary **must** be an order, start with a lowercase letter, and have no final period.

**Why:** it then completes the sentence "If applied, this commit will…".

Good:

```text
docs: explain how to report a bug
```

Bad:

```text
docs: Explained how to report a bug.
```

### `short-lines`

The first line **must** have at most 72 characters, and every other line at most 100.

**Why:** GitHub and Git tools cut longer titles.

Good:

```text
fix: stop the menu from closing on scroll
```

Bad:

```text
fix: stop the menu from closing when someone scrolls the page on a phone with a small screen
```

### `marked-breaking-change`

A change that breaks something for its users **must** have `!` before the colon, and a `BREAKING CHANGE:` footer that says what they have to do.

**Why:** it becomes a new major version, and the footer is what people read before they upgrade.

Good:

```text
feat!: remove the v1 manifest

BREAKING CHANGE: read the v2 manifest instead. It has the same fields.
```

Bad:

```text
feat: remove the v1 manifest
```

### `no-mixed-emoji`

A message **must not** have an emoji, unless the project's commit tool adds one to every message.

**Why:** a history where only some messages have an emoji is harder to scan.

Good, in a project without emoji:

```text
feat: add a dark theme
```

Bad, in the same project:

```text
feat: ✨ add a dark theme
```

### `checked-messages`

Commitlint **must** check every message in a `commit-msg` hook, and both the commits and the title of each pull request in CI.

**Why:** the hook catches a mistake while it is easy to fix. CI catches it when someone has no hooks.

Good, in `lefthook.yml`:

```yaml
commit-msg:
  jobs:
    - run: pnpm exec commitlint --edit {1}
```

Bad: a rule that is only written in the documentation, and that no tool checks.

### `single-config`

A project **must** have only one Commitlint configuration, `commitlint.config.mjs`. Where it is stricter than this standard, follow the configuration.

**Why:** with two configurations, the hook and CI can disagree about the same message.

Good:

```text
commitlint.config.mjs
```

Bad:

```text
.commitlintrc.json
commitlint.config.mjs
```

## Exceptions

Commits that a tool writes, such as Renovate, can use the tool's own wording if Commitlint accepts them.
