---
name: write-adr
description: Record a decision that is hard to reverse in an ADR in docs/adr/ - the next number, the status, date and issue, and the Context, Decision, Consequences and Alternatives considered sections - and supersede an accepted ADR with a new one instead of rewriting it. Use when the user chooses a framework, a database, a package manager, a public API or a security boundary, asks to write, accept or supersede an ADR, or a choice is debated in a pull request.
license: MIT
metadata:
  author: famiglio
  standard: documentation
---

# Write ADR

Record the decisions that are hard to reverse in Architecture Decision Records, as the documentation standard says, so that the reasons outlive the people who made them.

<!-- famiglio:requirements:start documentation -->
<!-- Copied from the documentation standard by `pnpm sync:skills`. Do not edit. -->

- **DOC-1** (must) A convention for people lives in one standard in `standards/`, named after its topic with nouns. Other documents and skills link to it instead of copying it.
- **DOC-2** (must) A standard follows the template: frontmatter, then Decision, Why, Requirements and Adopt it, and Examples, Exceptions and Related when they are needed.
- **DOC-3** (must) Each requirement has an ID made of the standard's prefix and a number, and one level: `must`, `must not`, `should`, `should not` or `may`.
- **DOC-4** (must not) Renumber or reuse a requirement ID. A removed requirement leaves a gap.
- **DOC-5** (must) A skill names its source standard in `metadata.standard` and cites requirement IDs instead of restating the rules.
- **DOC-6** (must) A decision that is hard to reverse is recorded in an ADR in `docs/adr/`, named `NNNN-short-title.md` and numbered in order.
- **DOC-7** (must) An ADR has a status, a date, a link to its issue, and the sections Context, Decision, Consequences and Alternatives considered.
- **DOC-8** (must not) Rewrite the decision of an accepted ADR. A new ADR supersedes it, and both link to each other.
- **DOC-9** (should) Write for people, in plain English: short sentences, the active voice, and one idea per paragraph.
- **DOC-10** (must) Relative links between documents resolve.
- **DOC-17** (must) Keep project documentation — root and workspace `README.md` files, community files (`CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`), `LICENSE` copyright metadata, and `docs/` outside `docs/standards/` and `docs/adr/` — accurate and in sync with the manifests, workflows and code.
- **DOC-18** (must not) Edit copied standards in `docs/standards/` (AG-8), accepted ADRs in `docs/adr/` (DOC-8), or generated changelogs in `CHANGELOG.md` (RL-5) during a documentation audit.
- **DOC-11** (must) A skill holds the steps of one task. A convention with no steps to run lives only in its standard, and has no skill.
- **DOC-12** (must) A skill is named with an imperative verb and its object, in kebab-case, in at most 64 characters, and its folder has the same name.
- **DOC-13** (must) A skill's `description` says what the skill does, then "Use when" and the requests, files, commands or errors that should load it, in at most 1024 characters.
- **DOC-14** (must) `SKILL.md` has a `#` title, one short paragraph on what the skill is for, and a `## Steps` numbered list. Each step starts with a bold action and gives the exact commands.
- **DOC-15** (should) `SKILL.md` stays under 500 lines. Details go in `references/`, one topic per file, each linked from the `## References` table of `SKILL.md`.
- **DOC-16** (must) Files to copy go in `assets/` and scripts to run go in `scripts/`. No file in a skill other than its own `SKILL.md` is named `SKILL.md`.

<!-- famiglio:requirements:end -->

## Steps

1. **Check that it needs an ADR:** the choice affects the whole system or is hard to reverse, such as a framework, a database, a public API or a security boundary (DOC-6). A routine fix needs none.
2. **Create `docs/adr/` if needed and find the next number,** with four digits, starting from `0001` when the directory has no ADRs yet:

   ```sh
   mkdir -p docs/adr
   ls docs/adr/ | grep -E '^[0-9]{4}-' | tail -1
   ```

3. **Copy the template** [assets/adr.template.md](assets/adr.template.md) to `docs/adr/NNNN-short-title.md`, with the title in kebab-case (DOC-6).
4. **Fill in the header** (DOC-7): `Status` is `Proposed` until the decision is agreed, then `Accepted` or `Rejected`. `Date` is today, as `YYYY-MM-DD`. `Issue` links the issue that asked for the decision. `Related` links the ADRs it builds on, or remove the line.
5. **Write the sections** (DOC-7), in plain English (DOC-9):
   - **Context:** the problem and its constraints, with numbers where they help.
   - **Decision:** what was decided, in the active voice.
   - **Consequences:** positive, negative and neutral.
   - **Alternatives considered:** other options considered (including keeping things as they are) and why they were not chosen.
6. **Change an accepted decision with a new ADR** (DOC-8). In the old one, change only the status, to `Superseded by ADR NNNN`, with a link to the new ADR, and link the old one from the new one. Never rewrite the old reasons.
7. **Check** the names, numbers, relative links (DOC-10), and the project's own quality checks:

   ```sh
   ls docs/adr/ | grep -Ev '^(README|[0-9]{4}(-[a-z0-9]+)+)\.md$' || echo "ADR names are fine."
   ls docs/adr/ | grep -oE '^[0-9]{4}' | sort | uniq -d
   for f in docs/adr/*.md; do
     grep -oE '\]\([^)#[:space:]]+\)' "$f" | sed 's/^\](\(.*\))$/\1/' | grep -Ev '^(https?:|mailto:)' | while IFS= read -r target; do
       test -e "docs/adr/$target" || echo "Broken link in $f: $target"
     done
   done
   ```

   The second command prints nothing (no number is used twice), and the link loop prints no broken links. Then run the target project's documented checks with the `run-quality-checks` skill (for example `pnpm lint+fmt:check` in a Node.js project, or the project's lint, format and spelling checks in a Python or other project).
