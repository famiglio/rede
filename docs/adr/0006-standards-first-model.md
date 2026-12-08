# ADR 0006: Standards are the source, skills are derived from them

- **Status:** Accepted
- **Date:** 2026-12-08
- **Issue:** [#24](https://github.com/famiglio/rede-new/issues/24), tracked in [#23](https://github.com/famiglio/rede-new/issues/23)
- **Related:** [ADR 0003: spellbook agent skills](0003-adopt-spellbook-skills.md)

## Context

rede 0.3.0 has four layers that say the same things:

| Layer     | Count | Problem                                                                                                                                         |
| --------- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Standards | 69    | One per skill, named after the skill (`commit-change.md`, `configure-czg.md`). They are a readable copy of the skills, not the source.          |
| Skills    | 69    | They repeat the policy instead of deriving it. Names mix the imperative and the gerund. They are installed twice (plugin and `.agents/skills`). |
| Rules     | 23    | A third copy of the same rules.                                                                                                                 |
| Prompts   | 19    | They orchestrate skills that can already be called as `/rede:<name>`, with one guide each in `docs/guides`.                                     |

For example, the rules on atomic commits are in `rules/atomic-commits.md` (23 lines), `skills/commit-change/SKILL.md` (60 lines) and `standards/commit-change.md` (90 lines), plus the `ship-change` prompt and the `collaboration.md` guide. A change to the policy must be made in five places, and the copies drift.

The standard template is a how-to (Purpose, Prerequisites, Correct way, Bad way, Verification, Troubleshooting). It has no place for the decision, the reasons, or numbered requirements that others can cite.

This repository rebuilds rede, so it can start from the right model instead of migrating the old one.

## Decision

### 1. Three parts, one source

| Part      | For       | Holds                                                                                 |
| --------- | --------- | ------------------------------------------------------------------------------------- |
| Standard  | People    | What Famiglio decided, why, and how to adopt it. **The only source of truth.**        |
| Skill     | Agents    | The steps of one task. Each skill comes from one standard and links to it.            |
| AGENTS.md | A project | The requirements that must always apply, taken from the standards the project adopts. |

In the terms of the README: the standards are the rede, the code that familiars follow. Skills are the spells that put it into practice.

A convention without steps to run (how to write a commit message, how to name a file) lives only in its standard. A skill exists only when there are steps.

### 2. Names

- **Standards** are named after their topic, with nouns: `git-commits.md`, `secrets.md`, `error-handling.md`. A reader scanning the index finds a topic, not an action.
- **Skills** are named with an imperative verb and an object: `commit-change`, `prepare-release`. Gerund "guide" skills are no longer needed, because guides become standards.
- Names are frozen after the first release of the new model, until 1.0.

### 3. The standard template

```markdown
---
id: git-commits
title: Git commits
summary: One logical change per commit, staged on purpose, never bypassing hooks.
prefix: COMMITS
labels: [git, workflow]
skills: [commit-change]
status: adopted # draft | adopted | deprecated
---

# Git commits

## Decision

## Why

## Requirements

- **COMMITS-1** (must) Each commit holds one logical change.

## Adopt it

## Examples

## Exceptions

## Related
```

Prerequisites, Verification and Troubleshooting are no longer fixed sections: they are operational steps and belong in the skill. "Adopt it" stays short and points to the skill.

### 4. Requirement IDs

Each requirement has a stable ID made of the prefix declared in the frontmatter and a number, for example `QC-3`, with a Markdown anchor for links.

- Reviews cite the ID ("issue (blocking): violates QC-4") instead of restating the rule.
- Skills cite the ID next to the step that applies it.
- An ID is never renumbered. A removed requirement leaves a gap, so old references never point to a different rule.

### 5. Skills are linked to standards, and checked

Skills are written by hand, in the format of section 6, because an agent needs commands and checks that a standard for people does not contain. The link is verified instead of generated:

1. Each skill declares its source in `metadata.standard`.
2. A script (`pnpm sync:skills`) copies the short text of the standard's requirements into the skill, between two markers. A skill installed without the `standards/` folder still has the requirements, and it cannot drift from the standard.
3. `lint:standards` checks the standards, and `lint:skills` checks that every skill names an existing standard, every cited ID exists, and every standard lists its skills in the frontmatter. Their scripts ship in the `check-standards` and `check-skills` skills, so projects run the same checks.
4. In CI, a pull request that changes a standard without touching its skills gets a warning asking to check them.

### 6. The skill format

Every skill follows the format of the famiglio/spellbook skills, for example [`spellbook-commitlint-config`](https://github.com/famiglio/spellbook/tree/main/skills/spellbook-commitlint-config), and the [Agent Skills specification](https://agentskills.io/specification).

**Folder.** One folder per skill, named after the skill:

```text
commit-change/
├── SKILL.md      # the steps, loaded when the skill is used
├── references/   # details, loaded only when a step needs them
├── assets/       # files to copy into the project, such as templates
└── scripts/      # scripts to run
```

`references/`, `assets/` and `scripts/` are optional: a skill has the ones it needs. `SKILL.md` stays short and links to them with relative paths. Each reference file covers one topic.

**Frontmatter.**

```yaml
---
name: commit-change
description: <What the skill does, in one sentence.> Use when <the requests, files or errors that should load it>.
license: MIT
metadata:
  author: famiglio
  standard: git-commits
---
```

- `name` matches the folder.
- `description` says what the skill does, then "Use when …" with the triggers. Agents load the skill by matching this text, so it names the files, commands and errors involved.
- `metadata.standard` is the source standard (section 5). spellbook skills use `metadata.package` instead.

**Body.**

1. A `#` title and one short paragraph: what the skill is for.
2. The requirement block copied from the standard (section 5).
3. `## Steps`: a numbered list. Each step starts with a bold action (**Install**, **Write the configuration**, **Check**), gives the exact command in a code block, and points to an asset or a reference when more detail is needed. Steps cite requirement IDs where they apply them.
4. Optional sections for a second task of the same skill, in the same style (for example, "Write a Commit Message").
5. `## References`: a table with the columns **File** and **Read it to**, one row per file in `references/`.

### 7. No rules and no prompts

Their jobs move as follows:

| Before                                                                                              | After                                                                                                                                          |
| --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `always_on` rules (secrets, commits, issues, quality checks)                                        | An "Always" section in the project's `AGENTS.md`, with the _must_ requirements of the adopted standards. The `adopt-famiglio` skill writes it. |
| `glob` rules (TypeScript, workflows, accessibility)                                                 | Skill descriptions with the trigger ("Use when editing `.github/workflows/`…"), and links to the standards in `AGENTS.md`.                     |
| CodeRabbit guidelines from `rules/*.md` (org) and `docs/rules/*.md` (starter)                       | `standards/*.md` and `docs/standards/*.md`. The organization configuration must change too.                                                    |
| Copilot files generated from the rules (`.github/copilot-instructions.md`, `.github/instructions/`) | `AGENTS.md`, which Copilot reads. The generated files are removed.                                                                             |
| Prompts as `/rede:…` commands in the plugin manifest                                                | Orchestrating skills (`bootstrap-node-project`, `bootstrap-repository`), which are already `/rede:…` commands. No `commands` in the manifest.  |
| `docs/guides/`                                                                                      | Removed. A short "getting started" in the README.                                                                                              |

The plugin description becomes "Famiglio standards, and the skills that apply them."

### 8. Tool skills come from spellbook

Skills that configure a tool with a `@famiglio/*` package (ESLint, Prettier, CSpell, VS Code, Commitlint, czg, EditorConfig, tsconfig) are not part of rede. They are the `spellbook-*` skills, installed separately ([ADR 0003](0003-adopt-spellbook-skills.md)). Standards only say that they exist. Lefthook has no spellbook package, so its skill stays in rede.

Skills that maintain only the rede plugin itself (`audit-agent-plugin`) go in this repository's `.claude/skills/`, not in the plugin.

Skills for writing standards ship in the plugin's `skills/`, like any other skill. Projects keep their own standards in `docs/standards/`, so they need the same steps. `write-standards` replaces the planned `create-standard`. For the same reason, skills for writing skills ship in the plugin too: projects derive their own skills from their standards, and `write-skills` replaces `create-agent-skill`. So do `check-standards` and `check-skills`, which ship the scripts behind `lint:standards` and `lint:skills`. Like every plugin skill, all four come from a standard (`documentation`) and are checked by `lint:skills`. Under `.claude/skills/` they would also be skipped by ESLint, Prettier and CSpell, which ignore agent folders.

### 9. About 25 standards

The 69 standards of rede 0.3.0 are merged by topic into about 25, in four groups:

- **Workflow:** `issue-workflow`, `git-commits`, `commit-messages`, `pull-requests`, `branch-protection`, `releases`
- **Repository:** `repository-baseline`, `naming`, `quality-checks`, `continuous-integration`, `dependencies`, `monorepos`, `node-projects`, `python-projects`
- **Code:** `typescript`, `error-handling`, `input-validation`, `runtime-configuration`, `logging`, `secrets`, `accessibility`, `testing`, `containers`
- **Documentation and agents:** `documentation`, `ai-agents`

`standards/README.md` becomes a manifesto of about ten principles, each linked to the standards that implement it.

Removed without a replacement: `create-agent-rule` and `set-up-github-copilot` (only needed for rules), `managing-python-dependencies-with-pnpm` (a niche, experimental pnpm feature; at most a note in `dependencies`), and `configure-git` (about the machine, not the repository; at most a note in `repository-baseline`).

## Consequences

### Positive

- A convention is written once. Skills, reviews and `AGENTS.md` cite it by ID instead of copying it.
- People get a readable manifesto, and agents get only the steps they need.
- About 25 standards and 30 skills instead of 69 + 69 + 23 + 19 files.
- `lint:standards`, `lint:skills` and the copied requirement blocks catch drift in CI.

### Negative

- Without `always_on` rules, Antigravity and other agents no longer load the base rules automatically. They work only when the project has an `AGENTS.md` with the "Always" section, which makes the `adopt-famiglio` skill the most important one.
- The CodeRabbit organization configuration must move from `rules/*.md` to `standards/*.md` at the same time, or reviews lose their guidelines.
- The sync script, `lint:standards` and `lint:skills` are new code to maintain.
- Users of rede 0.3.0 face renamed and removed skills and commands. The release notes must list every rename.

### Neutral

- Standards and skills are written from the content of rede 0.3.0, not from scratch.

## Open decisions

All three are settled:

- `releases`: one standard, or two (`versioning` and `publishing`). **One**, [`releases`](../../standards/releases.md).
- Requirement IDs: a prefix with an anchor (`QC-3`, recommended), or plain numbers cited as `quality-checks#3` (no prefixes to invent, but longer references). **A prefix**, as section 4 says.
- How a skill installed without the `standards/` folder reads the requirements. The proposal in section 5 is a block copied by a script. **An exact copy**, in [ADR 0007](0007-requirement-block-in-skills.md).

## Alternatives considered

- **Keep the four layers and sync them.** Rejected. It keeps three copies of every rule and the cost of keeping them in step.
- **Generate skills from standards.** Rejected. A skill needs commands, checks and ordering that a document for people does not contain. Linking and checking keeps both readable.
- **Rules as the source, standards generated from them.** Rejected. Rules are too short to explain a decision, and people would read generated text.
- **Keep prompts as entry points.** Rejected. Orchestrating skills already serve as commands, without a second format.
