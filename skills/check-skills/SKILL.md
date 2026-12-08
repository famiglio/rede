---
name: check-skills
description: Check the Famiglio skills with the bundled lint-skills script - the Agent Skills frontmatter and description, the Steps and References sections, linked reference files, the link between each skill and its standard, cited requirement IDs and relative links - fix each problem it reports, then review what a script cannot check. Use when a skill or a standard's skills list was written or changed, before a pull request that touches skills is opened, or when pnpm lint:skills or lint-skills.ts fails.
license: MIT
compatibility: Node.js 24.2 or later, which runs TypeScript directly, and the yaml package installed in the project.
metadata:
  author: famiglio
  standard: documentation
---

# Check Skills

Check that the skills follow the documentation standard and stay linked to the standards they apply (DOC-5, DOC-12 to DOC-15). The script in this skill's `scripts/` folder checks the structure and the links; the last steps review the content.

## Steps

1. **Find the skills and the standards.** In rede they are in `skills/` and `standards/`. In a project, the skills are where the project keeps its own, and the standards are usually in `docs/standards/`.
2. **Run the script** from the project root. In rede, which also requires `license: MIT` and `metadata.author: famiglio`:

   ```sh
   pnpm lint:skills
   ```

   In a project, run [scripts/lint-skills.ts](scripts/lint-skills.ts) with the two folders:

   ```sh
   node path/to/check-skills/scripts/lint-skills.ts --skills .agents/skills --standards docs/standards
   ```

   Add `--license <id>` or `--author <name>` to require them in every skill. If it says that it needs the yaml package, install it with `pnpm add -D yaml`.

3. **Fix each problem.** The script prints `file:line message`. Look up the message in [references/problems.md](references/problems.md) and fix the cause.
4. **Run the script again** until it prints `no problems`.
5. **Review what the script cannot check:**
   - The skill holds the steps of one task (DOC-11), and its name starts with an imperative verb (DOC-12).
   - Each step starts with a bold action, gives the exact command, and cites the requirement it applies instead of restating it (DOC-14, DOC-5).
   - The description names the files, commands and errors that should load the skill (DOC-13).
   - `SKILL.md` is under 500 lines (DOC-15), and files to copy are in `assets/` (DOC-16).
6. **Check the standards too** with the `check-standards` skill: this script reads only their ids, prefixes, `skills` lists and requirement IDs.

## References

| File                                  | Read it to                                                     |
| ------------------------------------- | -------------------------------------------------------------- |
| [problems.md](references/problems.md) | Understand and fix each message that lint-skills.ts can print. |
