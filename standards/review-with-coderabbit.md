---
id: review-with-coderabbit
description: 'Get an AI review of your branch before a person reviews it.'
labels: [tooling, quality]
---

# CodeRabbit

> Get an AI review of your branch before a person reviews it.

---

## Purpose

The [CodeRabbit CLI](https://docs.coderabbit.ai/cli) reviews the changes on your computer, so you can fix the problems it finds before you ask a person.

## Prerequisites

- You signed in with `coderabbit auth login`.
- `coderabbit usage` shows that reviews are left, or you accept the cost.
- Your branch has commits, and the project's checks pass.

## Dependencies

- CodeRabbit CLI 0.9.1 or later, installed with `curl -fsSL https://cli.coderabbit.ai/install.sh | sh`

---

## Run a review

### Correct way

Review the whole branch against `main`, before you mark the pull request as ready:

```bash
coderabbit review --base main --gate major
```

`--gate` reviews the whole branch again, even if you reviewed part of it before. It exits with `0` when nothing serious is found, `2` for a `major` or `critical` finding, and `1` when the review failed or is incomplete. Wait for it to finish: it takes 2 to 15 minutes.

### Bad way

- Running it on `main` without changes. There is nothing to review.
- Reviewing a change that holds a secret. The CLI sends the diff to CodeRabbit.

## Handle the findings

### Correct way

Fix the `critical` and `major` findings, after you check that they are right. Commit the fixes, and run the review once more without `--gate`: it then reviews only your fixes. List the findings you did not fix in the pull request.

### Bad way

- Applying every suggestion without reading it.
- Running the review again and again until nothing is left.
- Calling a review clean when it exited with `1`, or when it says `reused: true`.

## Handle the app's feedback

### Correct way

If the CodeRabbit app reviews your pull requests, check each of its comments against the code before you fix it. The app can also push commits to your branch: read them with `git log HEAD..origin/<branch>` before you pull, and remove what breaks your conventions, such as `<!-- coderabbit-ai-generated -->` comments.

### Bad way

- Pasting the app's fix prompts into an agent without checking them.
- Pulling the app's commits without reading them.

---

## Examples

For an agent, add `--agent`, which prints one JSON object per line:

```bash
coderabbit review --agent --base main
```

To set up the reviews of the repository, see the [CodeRabbit configuration](./configure-coderabbit.md).

---

## Verification

```bash
coderabbit auth status
coderabbit usage
```

You are signed in, and reviews are left for this period.

## Troubleshooting

| Problem                               | Solution                                                                    |
| ------------------------------------- | --------------------------------------------------------------------------- |
| `Not logged in`                       | Run `coderabbit auth login`.                                                |
| The CLI asks for `--use-credits`      | The included reviews are used up. Add the flag only if you accept the cost. |
| The review ends with `review_skipped` | No review ran. Check the scope, such as `--base main`.                      |
| Something else fails                  | Run `coderabbit doctor`.                                                    |

## Related

- [CodeRabbit configuration](./configure-coderabbit.md): Let CodeRabbit review ready pull requests against the rules of your project.
- [Pull requests and reviews](./review-pull-requests.md): Open small pull requests, and review them with clear, labeled comments.
- [Quality checks](./run-quality-checks.md): Run the same checks on your machine that CI runs.
- [Secrets](./manage-secrets.md): Keep passwords, keys, and tokens out of Git, logs, and the browser.
