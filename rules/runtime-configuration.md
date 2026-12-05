---
description: Keep settings that change between environments outside the code, read and validate them in one module at startup, and never give secrets a default.
trigger: model_decision
---

# Application Configuration

## Rules

1. Build once and configure each environment with environment variables. Never put environment-specific URLs or flags in the build, and never branch on the environment's name.
2. Read `process.env` in one configuration module. Parse and validate the values at startup, and export a frozen, typed object.
3. Stop at startup when a value is missing or malformed. Name the key and the problem, never the secret value.
4. Never give a secret a default. Defaults are fine for harmless settings, such as `PORT=3000` or `LOG_LEVEL=info`.
5. Use numbers and booleans for flags, not strings such as `"yes"`.

Use `skills/configuring-twelve-factor-apps/SKILL.md` for an example and the checks.
