# ADR 0007: Skills hold an exact copy of their standard's requirements

- **Status:** Proposed
- **Date:** 2026-12-09
- **Issue:** [#97](https://github.com/famiglio/rede-new/issues/97), planned in [#100](https://github.com/famiglio/rede-new/issues/100)
- **Related:** [ADR 0006: standards-first model](0006-standards-first-model.md), section 5

## Context

ADR 0006 makes the standards the only source of the Famiglio conventions, and derives the skills from them. A skill cites requirement IDs, such as `QC-4`, instead of restating the rules. But a skill is often installed without the `standards/` folder: in a project, through the agent plugin, or copied alone. There, an agent that reads `QC-4` cannot look it up.

ADR 0006 proposes that a script copies "the short text" of the requirements into each skill, between two markers, and leaves the details open. The example in `write-standards` shows paraphrased requirements, which is a second text of the same rules: someone must write it, and it drifts from the standard, which is the problem ADR 0006 solves.

Three questions are open:

1. What the block holds: the exact text, or a shorter one.
2. Which requirements: all of them, or only the ones the skill cites.
3. How the block is written and checked.

## Decision

1. **Exact copy.** The block holds each requirement as the standard writes it: the ID, the level and the text, on one line. Nobody writes a second version, so there is nothing to drift.
2. **Every requirement** of the source standard, `must` to `may`, in the order of the standard. The group headings of the standard are left out, so the block adds no headings to `SKILL.md`. The agent gets the whole policy, and the block does not change when the skill cites one more ID.
3. **Links become plain text.** A Markdown link in a requirement keeps its label and loses its target, because a skill installed alone cannot resolve `./naming.md`.
4. **Markers.** The block sits after the title paragraph of `SKILL.md`, before `## Steps`:

   ```markdown
   <!-- famiglio:requirements:start quality-checks -->
   <!-- Copied from the quality-checks standard by `pnpm sync:skills`. Do not edit. -->

   - **QC-1** (must) …

   <!-- famiglio:requirements:end -->
   ```

   The markers follow the `famiglio:always` markers of `AGENTS.md` (AG-3), so the same code extracts the requirements for both.

5. **Written by a script, checked in CI.** `pnpm sync:skills` writes the block of every skill from the standard in `metadata.standard`. `lint:skills` reports a skill whose block is missing or differs from the standard. Both scripts ship in the `check-skills` skill, so projects that write their own standards and skills run the same ones.

## Consequences

### Positive

- A skill works alone: every ID it cites is written next to it.
- The text exists once. The block is generated and checked, so it cannot drift.
- A change to a standard fails `lint:skills` until `pnpm sync:skills` runs, so the pull request that changes a rule also updates every skill that applies it.

### Negative

- Skills of long standards, such as `naming` with 20 requirements, grow by a screen of text that the agent reads every time it loads the skill.
- A new script to maintain and test.

### Neutral

- The `write-standards` example of a derived skill changes from paraphrased requirements to an exact copy.

## Alternatives considered

- **A short text for each requirement, in the standard.** Rejected. It doubles the writing of every requirement, and readers would not know which of the two texts rules.
- **Only the requirements that the skill cites.** Rejected for now. It keeps blocks short, but the block changes with every new citation, and an agent loses the requirements that a step applies without naming them. It can be revisited if blocks grow too long.
- **Links to the standards on GitHub, no copy.** Rejected. Agents often cannot fetch pages, and a link points to the latest text, not the text of the installed release.
- **A copy of the whole standard in `references/`.** Rejected. It is longer, and the Decision and Why sections are for people.
