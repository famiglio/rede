# Standards

What every Famiglio project does, and why. People read the standards, and the skills apply them.

| Standard                              | Summary                                                                                                                                      |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| [Commit messages](commit-messages.md) | Every commit message follows Conventional Commits, so that people and tools can read the history.                                            |
| [File names](filenames.md)            | Files and folders have lowercase names with hyphens, so that they work on every system and are easy to guess.                                |
| [JavaScript](javascript.md)           | JavaScript and TypeScript files are ES modules with clear comments, so that they run everywhere and explain themselves.                      |
| [package.json](packagejson.md)        | The scripts of package.json share one naming pattern, so that anyone can guess a command and know whether it changes files.                  |
| [Pull requests](pull-requests.md)     | Pull requests have one purpose, tell the truth about their checks, and get reviews that say what blocks the merge.                           |
| [Scripts](scripts.md)                 | The scripts of a repository are tested TypeScript files that only check by default, so that anyone can run them without risk.                |
| [Secrets](secrets.md)                 | Secrets stay out of Git, logs and browsers, and one that leaks is replaced at once, so that a mistake does little damage.                    |
| [Skills](skills.md)                   | Agent skills are named with a verb and an object, and describe when to use them, so that people and agents choose the right one.             |
| [Testing](testing.md)                 | Tests check what the code does, and give the same result alone, in any order and on every computer, so that people trust them.               |
| [TypeScript](typescript.md)           | TypeScript files have strict types and only syntax that Node.js can remove, so that they run without a build and the checker finds mistakes. |
| [Work on an issue](work-on-issue.md)  | The plan and the progress of the work live in GitHub issues, so that another person or agent can continue it at any time.                    |
| [Workflows](workflows.md)             | GitHub Actions workflows have names that say what they do, and no more power than they need.                                                 |

## Refer to a rule

Each rule has a name that says what it asks. Its full ID is the name of the file and the name of the rule:

```text
commit-messages/short-lines
```

Use the ID in reviews, skills and commits, and link to it: `standards/commit-messages.md#short-lines`.

## Write a standard

One standard covers one topic. Name the file after the topic, in lowercase with `-` between words: `commit-messages.md`.

It has these parts, in this order:

1. **Frontmatter:** a `summary` of one sentence.
2. **Introduction:** what we do, and why. One or two short paragraphs.
3. **Rules.**
4. **Exceptions,** only if there are any.

Add it to the table above. If it covers some kinds of files, add it to `code_guidelines` in [`.coderabbit.yaml`](../.coderabbit.yaml) too, so that the reviews check them.

### Write a rule

````md
### `short-lines`

Every line **must** have at most 100 characters.

**Why:** long lines are cut, or hard to read, on GitHub and in a terminal.

Good:

```text
fix: stop the menu from closing on scroll
```

Bad:

```text
fix: stop the menu from closing when someone scrolls the page on a phone with a small screen and a slow connection
```
````

- Use only **must** and **must not**. If breaking a rule would be fine, it is advice: leave it out.
- Ask for one thing in each rule, in one or two short sentences.
- Give the reason in one or two sentences, after **Why**.
- Show one good and one bad example, right under the rule. When a rule is not about text or code, describe them in words.
- Name the rule after what it asks, in two to four words: `short-lines`, not `line-length-rule-1`.

### Change a rule

Do not change the name of a rule, or give an old name to a new rule: reviews and skills refer to it. If the rule asks for something different, remove it and write a new one with a new name.
