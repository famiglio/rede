# Releasing

The version of the plugin is the same in four files:

- `package.json`
- `plugin.json`
- `.claude-plugin/plugin.json`
- `.antigravity-plugin/plugin.json`

## Release a version

1. Choose the version with the `versioning-releases` skill. Renaming a skill or a rule is a breaking change.
2. In a pull request, set the new `version` in the four files.
3. After the merge, tag the release from an up-to-date `main`:

   ```bash
   claude plugin tag --dry-run
   claude plugin tag --push
   ```

   It creates the tag `rede--v<version>`, after checking that the manifest and the marketplace entry agree.

Changesets will replace steps 2 and 3, and keep the four versions in step.
