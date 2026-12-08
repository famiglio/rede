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
