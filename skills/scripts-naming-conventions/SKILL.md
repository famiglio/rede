---
name: scripts-naming-conventions
description: Name package.json scripts as action:target:modifier (lint:check, format:fix, lint:spelling), keep them sorted, and name files under scripts/ in kebab-case, so people, agents, and CI can guess every command. Use when adding, renaming, or reviewing package.json scripts or files in scripts/.
license: MIT
metadata:
  author: famiglio
  category: workflow
---

# Script Names

With one naming pattern, anyone can guess the command: `pnpm lint:check` reads, `pnpm lint:fix` writes.

## Procedure

1. **Name the script `action[:target][:modifier]`:**

   | Script          | What it does                         |
   | --------------- | ------------------------------------ |
   | `build`         | Builds the project                   |
   | `format:check`  | Checks the formatting, without edits |
   | `format:fix`    | Formats the files                    |
   | `lint:check`    | Runs every static check, read-only   |
   | `lint:fix`      | Fixes what the checks can fix        |
   | `lint:spelling` | Checks the spelling                  |
   | `lint:types`    | Runs the type check                  |
   | `test`          | Runs the tests                       |
   - `check` reads only, and exits with an error when something is wrong. `fix` changes files. `watch` keeps running.
   - Use full words. Never shadow pnpm commands such as `install`, `publish`, or `version`.

2. **Keep `lint:check` complete.** When you add a check, add it to `lint:check` too.

3. **Sort the scripts alphabetically.**

4. **Name files in `scripts/` in kebab-case,** such as `scripts/build-registry.ts`.

5. **When you rename a script,** keep what it does, and update every workflow, Git hook, and document that calls it:

   ```bash
   git grep -n 'old-name'
   ```

## Verification

```bash
node -e '
const fs = require("node:fs");
const scripts = Object.keys(JSON.parse(fs.readFileSync("package.json", "utf8")).scripts ?? {});
const invalid = scripts.filter((name) => !/^[a-z0-9-]+(?::[a-z0-9-]+)*$/.test(name));
const sorted = [...scripts].sort((a, b) => a.localeCompare(b, "en"));
if (invalid.length) { console.error("Invalid script names:", invalid); process.exit(1); }
if (scripts.some((name, i) => name !== sorted[i])) { console.error("Scripts are not sorted."); process.exit(1); }
console.log("Script names are valid and sorted.");
'
find . -path ./node_modules -prune -o -path '*/scripts/*' -print | grep -E '/scripts/.*[:A-Z_ ]' || echo "Names in scripts/ are fine."
```
