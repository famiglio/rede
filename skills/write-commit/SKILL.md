---
name: write-commit
description: Writes Git commits that hold one change each, with a Conventional Commits message. Use when the user asks to commit, to save their work in Git or to split changes into commits, or when a Git hook or Commitlint refuses a commit.
license: MIT
compatibility: Needs Git. Checks the message with Commitlint when the project has it.
allowed-tools: Read(/${CLAUDE_PLUGIN_ROOT}/standards/**)
---

# Write a commit

1. Read both standards in full. They have the rules, and these steps only say when to apply them:
   - `${CLAUDE_PLUGIN_ROOT}/standards/git-commits.md`: what goes into a commit.
   - `${CLAUDE_PLUGIN_ROOT}/standards/commit-messages.md`: how to write its message.

   They are in the plugin, and not in the project: the `standards/` folder is two levels above the folder of this skill.

2. Read the instructions of the project, such as `AGENTS.md` and `CONTRIBUTING.md`, and its `commitlint.config.*`. Where they differ from the standards, follow the project.

3. See what changed, and which files were already staged:

   ```sh
   git status --short
   git diff
   git diff --cached
   ```

   Read the new files too: `git diff` does not show them.

4. Split the changes into logical changes. Do steps 5 to 8 for each one. If a change is not yours and the user did not ask for it, leave it out, and say so at the end.

5. Stage the files of this change by name. When one file holds two changes, stage only the right parts. `git add -p` needs a person, so give the parts to Git as a patch, which leaves the file itself as it is:

   ```sh
   git apply --cached - << 'EOF'
   <the patch, with only the parts of this change>
   EOF
   ```

6. Read what you are about to save. If it has a secret, a generated file or a forgotten test line, take it out and tell the user:

   ```sh
   git diff --cached
   ```

7. Write the message, and commit. Use one `-m` for the summary, and one for each paragraph that says why, if the summary is not enough:

   ```sh
   git commit -m "fix(menu): keep the menu open on scroll" -m "The scroll event also reached the page behind."
   ```

   If a hook refuses the commit, read its message, fix the cause, stage the fix and commit again.

8. Check that the commit has only the files of this change:

   ```sh
   git show --stat HEAD
   git status --short
   ```

9. Tell the user which commits you made, what you left out, and why. Push only if the user asked for it.
