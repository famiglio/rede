---
name: check-standards
description: Check the Famiglio standards in standards/ or docs/standards/ with the bundled lint-standards script - the frontmatter, the sections, the requirement IDs and prefixes, the cited IDs and the relative links - fix each problem it reports, then review what a script cannot check. Use when a standard was written or changed, before a pull request that touches standards is opened, or when pnpm lint:standards or lint-standards.ts fails.
license: MIT
compatibility: Node.js 24.2 or later, which runs TypeScript directly, and the yaml package installed in the project.
metadata:
  author: famiglio
  standard: documentation
---

# Check Standards

Check that the standards follow the documentation standard, so that skills, reviews and other documents can cite their requirements (DOC-2 to DOC-4). The script in this skill's `scripts/` folder checks the structure; the last steps review the content.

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

1. **Find the standards.** They are in `standards/` in rede, and usually in `docs/standards/` in a project.
2. **Run the script** from the project root, with the folder of the standards. In rede:

   ```sh
   pnpm lint:standards
   ```

   In a project, run [scripts/lint-standards.ts](scripts/lint-standards.ts) with the folder of the standards:

   ```sh
   node path/to/check-standards/scripts/lint-standards.ts docs/standards
   ```

   If it says that it needs the yaml package, install it with `pnpm add -D yaml`.

3. **Fix each problem.** The script prints `file:line message`. Look up the message in [references/problems.md](references/problems.md) and fix the cause. Never renumber a requirement to silence a duplicate ID (DOC-4).
4. **Run the script again** until it prints `no problems`.
5. **Review what the script cannot check:**
   - The standard covers one topic, named with nouns, and no other standard says the same thing (DOC-1).
   - Each requirement states one rule that a reviewer can check.
   - The text is plain English, for people (DOC-9).
6. **Check the skills too** with the `check-skills` skill when a standard's requirement IDs or `skills` list changed: the skills cite them.

## References

| File                                  | Read it to                                                        |
| ------------------------------------- | ----------------------------------------------------------------- |
| [problems.md](references/problems.md) | Understand and fix each message that lint-standards.ts can print. |
