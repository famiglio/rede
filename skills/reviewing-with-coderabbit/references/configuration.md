# Configure CodeRabbit

Read this when you create or change `.coderabbit.yaml`, or check a configuration that the user wrote for the CodeRabbit web app.

1. **Create the file with the CLI:** `coderabbit config` creates `.coderabbit.yaml`, which the CLI and the GitHub app both read. To change it, use the official `coderabbit-config` skill.

2. **Validate any configuration before the user saves it,** also a draft for the organization settings:

   ```bash
   coderabbit config validate path/to/config.yaml --agent
   ```

   It prints `"ok": true` and the schema it used, such as `schema.v3.json`. A valid file can still do the wrong thing: read the description of each key in the schema.

3. **Change only what the task needs.** Changing the review settings changes the reviews of every pull request.
