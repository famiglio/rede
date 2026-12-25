# Standards

What every Famiglio project does, and why. People read the standards, and the skills apply the tasks they cover.

## Work together

| Standard                              | Summary                                                                                                                                          |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| [Work on an issue](work-on-issue.md)  | The plan and the progress of the work live in GitHub issues, so that another person or agent can continue it at any time.                        |
| [Planning](planning.md)               | The steps of a plan say what blocks them in one place, and stay in one plan even across repositories, so that anyone can see what can start now. |
| [Git commits](git-commits.md)         | A commit holds one change, chosen and read before it is saved, so that the history is safe and easy to follow.                                   |
| [Commit messages](commit-messages.md) | Every commit message follows Conventional Commits, so that people and tools can read the history.                                                |
| [Pull requests](pull-requests.md)     | Pull requests have one purpose, tell the truth about their checks, and get reviews that say what blocks the merge.                               |
| [Documentation](documentation.md)     | Documentation is written in plain English, says only what is true, and changes together with the code, so that people can trust it.              |
| [AI agents](ai-agents.md)             | AI agents read the same short instructions, tell the truth about their work, and leave the decisions that matter to people.                      |

## Set up a repository

| Standard                                              | Summary                                                                                                                                |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| [Repository](repository.md)                           | Every repository has the same basic files, so that a new person can understand it, set it up and change it safely.                     |
| [Development environment](development-environment.md) | A new person can set up a project by following one short guide, and knows at once that everything works.                               |
| [Branch protection](branch-protection.md)             | The default branch accepts only reviewed pull requests with passed checks, so that it always works.                                    |
| [Workflows](workflows.md)                             | GitHub Actions workflows have names that say what they do, and no more power than they need.                                           |
| [Quality checks](quality-checks.md)                   | The same checks run on every computer, before each commit and in CI, so that problems are found early and by everyone in the same way. |
| [Dependencies](dependencies.md)                       | A project has few dependencies, installs exact versions, and reads each update, so that code from strangers does not surprise it.      |
| [package.json](packagejson.md)                        | The scripts of package.json share one naming pattern, so that anyone can guess a command and know whether it changes files.            |
| [Scripts](scripts.md)                                 | The scripts of a repository are tested TypeScript files that only check by default, so that anyone can run them without risk.          |
| [Skills](skills.md)                                   | Agent skills are named with a verb and an object, and describe when to use them, so that people and agents choose the right one.       |
| [Monorepos](monorepos.md)                             | The packages of one repository have clear borders, the same commands, and one version of each shared dependency.                       |
| [Releases](releases.md)                               | A version number says what changes for the users, and every release is approved by a person and published from CI.                     |

## Write code

| Standard                                | Summary                                                                                                                                                         |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [File names](filenames.md)              | Files and folders have lowercase names with hyphens, so that they work on every system and are easy to guess.                                                   |
| [JavaScript](javascript.md)             | JavaScript and TypeScript files are ES modules with clear comments, so that they run everywhere and explain themselves.                                         |
| [TypeScript](typescript.md)             | TypeScript files have strict types and only syntax that Node.js can remove, so that they run without a build and the checker finds mistakes.                    |
| [Code structure](code-structure.md)     | JavaScript and TypeScript code lives in small files with one function each, in folders by topic, with comments on the steps, so that people find and follow it. |
| [Testing](testing.md)                   | Tests check what the code does, and give the same result alone, in any order and on every computer, so that people trust them.                                  |
| [Error handling](error-handling.md)     | Errors keep their cause, are handled or passed on, and tell people what to do, so that problems are found quickly.                                              |
| [Input validation](input-validation.md) | Data from outside is checked once, where it enters, so that the rest of the code can trust it.                                                                  |
| [Logging](logging.md)                   | Services write logs that tools can search, with the same fields everywhere and no private data, so that we can find out what happened.                          |
| [Accessibility](accessibility.md)       | Everyone can use our interfaces, with a keyboard, a screen reader or low vision, because they follow WCAG 2.2 at level AA.                                      |

## Use a language or a tool

| Standard                    | Summary                                                                                                                            |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| [Node.js](nodejs.md)        | A Node.js project says which versions it needs and what it publishes, so that it works in the same way on every computer.          |
| [Python](python.md)         | Python projects use uv, Ruff, mypy and pytest with strict settings, so that everyone gets the same versions and the same checks.   |
| [Go](go.md)                 | Go projects use the standard tools and layout, return every error with its context, and can be stopped at any time.                |
| [Rust](rust.md)             | Rust projects pin their toolchain, pass Clippy without warnings, and return errors instead of stopping the program.                |
| [Containers](containers.md) | Container images are small, repeatable and without secrets, and run without special rights, so that they are safe to run anywhere. |

## Keep it safe

| Standard                                          | Summary                                                                                                                      |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| [Secrets](secrets.md)                             | Secrets stay out of Git, logs and browsers, and one that leaks is replaced at once, so that a mistake does little damage.    |
| [Vulnerabilities](vulnerabilities.md)             | People can report a vulnerability in private, get an answer on time, and hear about it in public only when the fix is ready. |
| [Runtime configuration](runtime-configuration.md) | A program is built once, and reads its settings from the environment when it starts, where it checks them all.               |

## Choose the standards for a project

A project can be of several kinds, such as `node` and `web`. It needs the standards of each one, and the ones of `all`:

- **`all`**, every project: [Work on an issue](work-on-issue.md), [Planning](planning.md), [Git commits](git-commits.md), [Commit messages](commit-messages.md), [Pull requests](pull-requests.md), [Documentation](documentation.md), [AI agents](ai-agents.md), [Repository](repository.md), [Development environment](development-environment.md), [Branch protection](branch-protection.md), [Workflows](workflows.md), [Quality checks](quality-checks.md), [Dependencies](dependencies.md), [File names](filenames.md), [Secrets](secrets.md), [Vulnerabilities](vulnerabilities.md)
- **`node`**, a project in JavaScript or TypeScript: [Node.js](nodejs.md), [package.json](packagejson.md), [Scripts](scripts.md), [JavaScript](javascript.md), [TypeScript](typescript.md), [Code structure](code-structure.md), [Testing](testing.md), [Error handling](error-handling.md), [Input validation](input-validation.md), [Runtime configuration](runtime-configuration.md)
- **`python`**, a project in Python: [Python](python.md), [Testing](testing.md), [Error handling](error-handling.md), [Input validation](input-validation.md), [Runtime configuration](runtime-configuration.md)
- **`go`**, a project in Go: [Go](go.md), [Testing](testing.md), [Error handling](error-handling.md), [Input validation](input-validation.md), [Runtime configuration](runtime-configuration.md)
- **`rust`**, a project in Rust: [Rust](rust.md), [Testing](testing.md), [Error handling](error-handling.md), [Input validation](input-validation.md), [Runtime configuration](runtime-configuration.md)
- **`monorepo`**, a repository with several packages: [Monorepos](monorepos.md)
- **`package`**, a project that publishes a package: [Releases](releases.md)
- **`web`**, a project with a web interface: [Accessibility](accessibility.md)
- **`service`**, a program that runs on a server: [Logging](logging.md), [Containers](containers.md)
- **`skills`**, a repository with agent skills: [Skills](skills.md)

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

Add it to one of the tables above, and to each kind of project that needs it in [Choose the standards for a project](#choose-the-standards-for-a-project). `index.json` takes the title, the group and the kinds from there. If it covers some kinds of files, add it to `code_guidelines` in [`.coderabbit.yaml`](../.coderabbit.yaml) too, so that the reviews check them.

After you add or change a standard, or change its title, its group or its kinds here, run `pnpm sync:fix:standards-index`, and commit `index.json` with it: other tools read the hash of each standard there.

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
