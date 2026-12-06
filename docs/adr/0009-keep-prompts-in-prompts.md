# 0009. Keep Prompts in prompts/

- **Status:** accepted
- **Date:** 2026-12-06

## Context and Problem Statement

A skill holds the steps of one task, and an agent loads it when a request matches its description. Many requests need several skills in order, such as starting a project and protecting its branch, and people have to know which skills exist to ask for them. People need ready requests that name the skills and the result to expect.

## Considered Options

1. Examples in each standard
2. Plugin commands, such as `commands/` in Claude Code
3. Markdown prompts in `prompts/<topic>/`, with an index

## Decision Outcome

Chosen option: **Markdown prompts in `prompts/<topic>/`**, because every agent can read a Markdown file, by a paste or a mention such as `@prompts/setup/start-node-project.md`, while plugin commands work only in one agent. Topics group the prompts by the stage of the work, such as `setup` or `release`, and `prompts/README.md` lists them.

Claude Code also loads the same files as commands: `.claude-plugin/plugin.json` lists each prompt in `commands`, so `/rede:start-node-project` runs it, and its frontmatter has a `description` and an `argument-hint`. The list names each file instead of the folder, so `README.md` is not a command.

### Consequences

- **Good:** one request starts a job of several skills, in any agent, and people find the skills through the jobs they want done.
- **Good:** in Claude Code, a prompt is one command away, without a copy.
- **Bad:** a prompt depends on the names of its skills, so `lint:standards` must check that each skill it names exists. Commands and skills share the `/rede:` namespace, so a prompt cannot have the name of a skill, and the command list in the manifest must follow every new prompt.
