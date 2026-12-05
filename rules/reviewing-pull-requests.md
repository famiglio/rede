---
description: Keep pull requests focused and self-reviewed, report checks truthfully, and review with Conventional Comments that say what blocks the merge.
trigger: always_on
---

# Pull Requests and Reviews

## Rules

1. One pull request holds one plan of the development workflow. Keep it small enough to review, about 400 changed lines without lock files and snapshots. If a request needs much more, propose to the user to split it into several plans.
2. Before marking a pull request ready, read the whole diff against `main`, remove debug output and temporary files, and run the project's checks.
3. Write the description with the repository's pull request template, if there is one. Say why the change is needed, what changed, and which checks ran. Name the checks that did not run. Never write that something passed if it did not run.
4. Review behavior, edge cases, security, public contracts, and tests. Leave formatting to the tools. Review changes from people and from agents the same way.
5. Start each review comment with a Conventional Comments label: `issue (blocking):`, `question:`, `suggestion (non-blocking):`, `nitpick (non-blocking):`, or `praise:`. Use `issue (blocking):` only for what must change before the merge.
6. Resolve a thread only when the problem is fixed, or the reviewer agrees.

Use `skills/reviewing-pull-requests/SKILL.md` for the commands.
