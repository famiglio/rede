# Work on an issue

How to choose an issue, claim it, and deliver it. The plan and the progress of the work live on GitHub, so that another person or agent can continue when you stop.

Before you start, [set up a development environment](development-environment.md). **Must** marks a rule, and **should** marks a rule that can have a justified exception.

## Find an issue

Never open a public issue for a security problem: [report it privately](report-security-vulnerability.md).

Look in the [open issues](https://github.com/famiglio/rede/issues) and use the labels to choose:

| Label                                                                              | Meaning                                          |
| ---------------------------------------------------------------------------------- | ------------------------------------------------ |
| [`good first issue`](https://github.com/famiglio/rede/labels/good%20first%20issue) | A good start if you are new to rede              |
| [`help wanted`](https://github.com/famiglio/rede/labels/help%20wanted)             | The maintainers would like someone to take it    |
| [`bug`](https://github.com/famiglio/rede/labels/bug)                               | Something does not work                          |
| [`accessibility`](https://github.com/famiglio/rede/labels/accessibility)           | A barrier for people with disabilities           |
| [`documentation`](https://github.com/famiglio/rede/labels/documentation)           | The documentation is wrong or incomplete         |
| [`enhancement`](https://github.com/famiglio/rede/labels/enhancement)               | A new feature or an improvement                  |
| [`question`](https://github.com/famiglio/rede/labels/question)                     | Needs more information before anyone works on it |

Do not work on an issue that has an assignee, or that someone claimed in a comment.

If there is no issue for your idea, open one first and wait for a maintainer to agree before you write a large change.

## Claim an issue

Add a comment that says you are working on it and when you expect to finish, such as:

- "I'll work on this over the weekend."
- "I'm taking this. Give me two weeks."

A maintainer then assigns the issue to you.

### Help with a claimed issue

If a claimed issue has had no activity for two weeks, ask the person before you start: "Are you still working on this? I'd like to help." They decide. If they do not answer within a week, ask a maintainer.

### Give up an issue

If you cannot finish, say so in a comment, and push what you have if it is useful. Nobody will blame you, and someone else can take over.

## Plan the work

1. Read the state first: `git status`, the open issues, and the open pull requests. If a plan is already open for the same work, continue it instead of starting a new one.
2. Write the issue, with one of the [forms](https://github.com/famiglio/rede/issues/new/choose). It must have an imperative title, such as "Add the theme colors", and a body that says what to change, why, and how to verify it.
3. If the work has more than one step, open one issue for each step, and a **plan issue** with a task list that links them:

   ```md
   - [ ] #12
   - [ ] #13
   ```

A request with a single step needs no plan issue.

## Do the work

1. Create one branch for the plan, from an up-to-date `main`. Name it `<type>/<issue>-<slug>`, with the number of the plan issue, or of the only issue. Never commit to `main`.

   ```sh
   git switch -c feat/14-dark-theme
   ```

2. Work on one issue at a time. Run `pnpm lint+fmt:fix`, read the diff, then commit with `pnpm commit`.
3. Push when the issue is done, and tick its box in the plan issue. Work that stays on your computer is lost to everyone else.
4. After the first push, open a **draft** pull request. Its title must follow [Conventional Commits](https://www.conventionalcommits.org/), and its body must have one `Closes` line for each issue that it delivers:

   ```sh
   gh pr create --draft --title "feat: add a dark theme" \
     --body $'Closes #12\nCloses #13\nCloses #14'
   ```

If you find other work along the way, open a new issue for it and link it from the plan. You should use the labels that already exist. A large plan may use more than one branch, each with its own pull request, when the steps can be reviewed apart.

## Finish

1. When every issue of the branch is done and the checks pass, mark the pull request as ready for review.
2. A maintainer reviews it and merges it with a squash merge.
3. The merge closes the issues through the `Closes` lines. Never close by hand an issue whose change is not on `main`, unless it will not be done.

## Exceptions

Issues and pull requests that a tool manages, such as the ones from Renovate, do not need a plan.
