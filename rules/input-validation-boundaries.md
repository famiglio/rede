---
description: Validate untrusted data where it enters the system with strict schemas, limit its size, and block path traversal, injection, and forged webhooks.
trigger: model_decision
---

# Input Validation

## Rules

1. Parse external data with a strict runtime schema, such as Zod. Never cast it: `JSON.parse(body) as User` checks nothing.
2. Reject unknown fields at APIs and configuration files, with strict objects or `additionalProperties: false`.
3. Validate every input: request bodies, query and path parameters, headers, cookies, webhooks, environment variables, CLI flags, and configuration files.
4. Limit the size of bodies, strings, arrays, uploads, and pages before you process them.
5. Resolve external paths against a trusted folder, and reject any result outside it.
6. Use parameterized queries. Run programs with `execFile` or `spawn` and an array of arguments, never with `exec` or `shell: true` and untrusted values.
7. Check webhook signatures on the raw request bytes, with a constant-time comparison, before you parse the payload.

Use `skills/input-validation-boundaries/SKILL.md` for examples and the checks.
