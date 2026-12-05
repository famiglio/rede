---
description: Write service logs as one-line JSON with a time, a level, a static message, the service, and a trace ID, and redact secrets and personal data.
trigger: model_decision
---

# Structured Logging

## Rules

1. In services, write logs as one JSON object per line to `stdout`, through a logger such as pino. Never use `console.log`. A CLI may write its output to `stdout` and `stderr` directly.
2. Each line has an ISO 8601 UTC time, a `level`, a static `message`, the `service`, and the `trace_id` when there is one. Name the fields once, and keep them in every service.
3. Keep the message static, and put the values in fields: `logger.info({ orderId, durationMs }, 'order created')`.
4. Use the levels consistently: `debug` for diagnostics, `info` for milestones, `warn` for problems the code recovers from, `error` for failed operations, `fatal` for errors that stop the process.
5. Log errors as objects, with their type, message, stack, and cause.
6. Redact credentials, authorization headers, cookies, and personal data in the logger configuration.
7. Never log full request or response bodies, or large arrays, at `info` on hot paths.

Use `skills/writing-structured-logs/SKILL.md` for a configuration and the checks.
