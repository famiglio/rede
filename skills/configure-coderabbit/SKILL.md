---
name: configure-coderabbit
description: Set up .coderabbit.yaml for the CodeRabbit reviews of a repository from the Famiglio configuration - inherited organization settings, no reviews of draft pull requests, and the project's rules as review guidelines - and validate it with the CodeRabbit CLI. Use when creating or changing .coderabbit.yaml, or when CodeRabbit reviews too much, too early, or ignores the project's rules.
license: MIT
compatibility: Requires the CodeRabbit app on the repository. Validation needs the CodeRabbit CLI 0.9.1 or later.
metadata:
  author: famiglio
  category: tooling
---

# Configure CodeRabbit

Give the repository a `.coderabbit.yaml` that reviews ready pull requests against the rules of the project.

## Prerequisites

- A person installed the CodeRabbit app on the repository or its organization. Never install it yourself.
- Read the existing `.coderabbit.yaml` or `.coderabbit.yml`, if there is one.

## Procedure

1. **Copy [the configuration](assets/config.yaml)** to `.coderabbit.yaml`. When the file exists, keep its settings, add only the missing keys, and ask the user before you change a review setting: it changes the reviews of every pull request.

   The configuration:
   - `inheritance: true` applies the organization settings first. In the `famiglio` organization, they read the rules of rede.
   - `auto_review.drafts: false` waits until the pull request is ready.
   - `code_guidelines.filePatterns` names the files with the rules of the repository.

2. **Point `filePatterns` to the rules of the project,** such as `rules/*.md` or `.github/instructions/*.instructions.md`. Remove the key when the project has no rules.

3. **Validate the file:**

   ```bash
   coderabbit config validate .coderabbit.yaml --agent
   ```

   It prints `"ok": true`. If the CLI is missing, ask the user to install it; never install it yourself. A valid file can still do the wrong thing: read the description of each key in the [schema](https://www.coderabbit.ai/integrations/schema.v3.json).

4. **For other keys,** use the official `coderabbit-config` skill, and change only what the task needs.

## Verification

```bash
coderabbit config validate .coderabbit.yaml --agent
```

The output holds `"ok": true`, and the next pull request gets a review only when it is ready.
