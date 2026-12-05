# 0007. Name the Object of a Skill in the Singular

- **Status:** accepted
- **Date:** 2026-12-06

## Context and Problem Statement

[ADR 0006](./0006-name-skills-with-an-imperative-verb.md) made each skill name a command, such as `/rede:review-pull-requests`. An agent runs the command on one thing: the pull request, the repository, or the commit message in front of it. A plural object reads as work on many things at once.

## Considered Options

1. Keep the plural objects: `review-pull-requests`
2. The singular for one thing, the plural for a set or a name: `review-pull-request`, `manage-secrets`, `secure-github-actions`
3. The singular everywhere: `manage-secret`, `update-dependency`

## Decision Outcome

Chosen option: **the singular for one thing**, because `/rede:review-pull-request` reads as the task in front of the agent. The plural stays when the skill works on a set, such as `manage-secrets`, `update-dependencies`, or `run-quality-checks`, and in names, such as `secure-github-actions` or `write-gitattributes`.

### Consequences

- **Good:** commands that name the one thing they act on.
- **Bad:** 24 `/rede:<skill>` commands change, a breaking change for users. `lint:standards` cannot check the form: reviewers do.
