# Split a Skill into References

Read this when a skill has several independent tasks, or a procedure too long to load every time.

1. **Keep in `SKILL.md` what always applies:** the goal, the prerequisites, the rules for every task, and a list to choose the task:

   ```markdown
   ## Choose the task

   - **Review the branch before the pull request is ready:** follow [local review](references/local-review.md).
   - **Change the configuration:** follow [configuration](references/configuration.md).
   ```

2. **Move each task to `references/<task>.md`,** from [the reference template](../assets/reference.template.md). A reference starts with one `# ` title, has no frontmatter, and opens with a sentence that says when to read it.

3. **Link every reference from `SKILL.md`** with a relative path, such as `references/local-review.md`. An agent never finds a reference that nothing links.

4. **Link between references by file name,** such as a link to `results.md` at the end of `local-review.md`, when one task leads to another.

## Verification

```bash
pnpm lint:standards
```

It fails when a reference is not linked from `SKILL.md`, has a frontmatter, or does not have exactly one `# ` title.
