# Standards

What every Famiglio project does, and why. People read the standards, and the skills apply them.

| Standard                              | Summary                                                                                           | Status |
| ------------------------------------- | ------------------------------------------------------------------------------------------------- | ------ |
| [Commit messages](commit-messages.md) | Every commit message follows Conventional Commits, so that people and tools can read the history. | Draft  |

A standard is a **draft** until a maintainer marks it as **adopted**.

## Refer to a rule

Each rule has a name that says what it asks. Its full ID is the name of the file and the name of the rule:

```text
commit-messages/short-lines
```

Use the ID in reviews, skills and commits, and link to it: `standards/commit-messages.md#short-lines`.

## Write a standard

One standard covers one topic. Name the file after the topic, with nouns, in lowercase with `-` between words: `commit-messages.md`.

It has these parts, in this order:

1. **Frontmatter:** a `summary` of one sentence, and the `status`, `draft` or `adopted`.
2. **Introduction:** what we do, and why. One or two short paragraphs.
3. **Rules.**
4. **Exceptions,** only if there are any.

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

Do not change the name of a rule in an adopted standard, or give an old name to a new rule: reviews and skills refer to it. If the rule asks for something different, remove it and write a new one with a new name.
