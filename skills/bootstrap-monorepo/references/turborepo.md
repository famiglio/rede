# Configure Turborepo

Read this to set up `turbo.json`, add a task, or fix a cached result.

Turborepo runs the scripts of every package in dependency order, and skips the work whose inputs did not change.

## Steps

1. **Describe the tasks** in `turbo.json` at the root (MR-8, MR-9):

   ```json
   {
     "$schema": "https://turborepo.dev/schema.json",
     "ui": "stream",
     "tasks": {
       "build": { "dependsOn": ["^build"], "outputs": ["dist/**"] },
       "lint:types": { "dependsOn": ["^build"], "outputs": [] },
       "test": { "dependsOn": ["^build"], "outputs": [] },
       "test:coverage": { "dependsOn": ["^build"], "outputs": ["coverage/**"] },
       "lint:fix": { "cache": false },
       "fmt:fix": { "cache": false }
     }
   }
   ```

   - `^build` builds the packages that a package depends on first.
   - `outputs` lists the files that a task writes, so a cached run restores them. Use `[]` for a task that writes nothing.
   - `"cache": false` for every task that changes source files, such as `lint:fix` and `fmt:fix`.
   - Add package-specific output overrides when a framework writes elsewhere:

     ```json
     // apps/web/turbo.json
     {
       "$schema": "https://turborepo.dev/schema.json",
       "extends": ["//"],
       "tasks": {
         "build": { "outputs": [".next/**", "!.next/cache/**"] }
       }
     }
     ```

   - `"ui": "stream"` keeps the logs readable in CI and in the output of an agent.

2. **Run the tasks from the root scripts** (MR-8):

   ```json
   "scripts": {
     "build": "turbo run build",
     "lint:types": "turbo run lint:types",
     "test": "turbo run test"
   }
   ```

   `--filter=<package>...` runs a task for that package and everything it depends on.

3. **Ignore the generated folders** in `.gitignore`: at least `node_modules`, `.turbo` and every `outputs` folder. Turborepo hashes the files that Git does not ignore, so these folders would change the hash at every run.
4. **Never fix a wrong result with `--force`** (MR-10). When `--force` changes the result, a task misses an `inputs` or `outputs` entry: fix `turbo.json`.

## Verification

```sh
pnpm exec turbo run build --dry-run=json > /dev/null
pnpm exec turbo run build
pnpm exec turbo run build
```

The dry run finds no cycle and no missing script, and the second build reports every task as cached.
