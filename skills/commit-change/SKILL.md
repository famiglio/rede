---
name: commit-change
description: Commit one logical change - stage it on purpose, read the staged diff, write a Conventional Commits message that passes Commitlint, and commit without skipping the hooks. Use when the user asks to commit, after finishing an issue of a plan, when a commit-msg hook or Commitlint rejects a message, or when a commit mixes unrelated changes.
license: MIT
compatibility: Requires Git. The message check needs the project's Commitlint.
metadata:
  author: famiglio
  standard: git-commits
---

# Commit Change

Commit one logical change at a time, as the git-commits standard says, with a message that follows the commit-messages standard.

<!-- famiglio:requirements:start git-commits -->
<!-- Copied from the git-commits standard by `pnpm sync:skills`. Do not edit. -->

- **GC-1** (must) A commit holds one logical change. Unrelated refactors, formatting sweeps and features go in separate commits.
- **GC-2** (must) Stage explicit paths or hunks, with `git add <path>` or `git add -p`. Run `git add -A` or `git add .` only after reading every path in `git status --short`.
- **GC-3** (must not) Stage plaintext `.env*` files, credentials, private keys, generated output such as `dist/`, or temporary debug files. The secret-free `.env.example` file is allowed.
- **GC-4** (must) Read the staged diff, with `git diff --cached`, before committing.
- **GC-5** (must not) Skip the hooks with `--no-verify` or `LEFTHOOK=0` without a maintainer's approval.
- **GC-6** (must not) Amend or force-push commits that are already on `main` or a `release/*` branch without a maintainer's approval. Fix them with a new commit or `git revert`.
- **GC-7** (must) Write the message as the commit messages standard says.

<!-- famiglio:requirements:end -->

## Steps

1. **Read the changes:**

   ```sh
   git status --short
   git diff
   ```

   When they hold more than one logical change, commit each one on its own (GC-1).

2. **Stage the paths** of one change by name, and the hunks of a file that holds two (GC-2):

   ```sh
   git add path/to/file
   git add -p path/to/other-file
   ```

   Never stage `.env*` files, keys, build output or debug files (GC-3).

3. **Read the staged diff** (GC-4):

   ```sh
   git diff --cached
   ```

4. **Read the message rules** of the project: `commitlint.config.*` and `cz.config.*`, and the presets they extend (CM-1). Their rules win over the defaults of [references/message.md](references/message.md).
5. **Write the message** as [references/message.md](references/message.md) says (GC-7), and check it before you commit:

   ```sh
   printf '%s\n' "feat: ✨ add a dry-run flag" | pnpm exec commitlint
   ```

   Never run `pnpm commit` (czg) from an agent: it waits for answers.

6. **Save the intended message**, validate it, then commit the same file (GC-5):

   ```sh
   msg=$(mktemp)
   cat > "$msg" << 'EOF'
   <type>(<scope>): <summary>
   
   <body>
   EOF
   pnpm exec commitlint --edit "$msg" --verbose && git commit -F "$msg"
   rm -f "$msg"
   ```

   When a hook fails, fix the cause and commit again. Never pass `--no-verify`, and never amend or force-push commits already on `main` or a `release/*` branch (GC-6).

7. **Check** the commit:

   ```sh
   git log -1 --stat
   git status --short
   ```

   The commit lists only the files of the change, and nothing of it is left unstaged.

## References

| File                                | Read it to                                                     |
| ----------------------------------- | -------------------------------------------------------------- |
| [message.md](references/message.md) | Write the header, the body and the footer of a commit message. |
