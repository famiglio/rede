---
description: Return every HTTP API error as RFC 9457 Problem Details with an accurate status code, and never expose internal details.
trigger: model_decision
---

# HTTP API Errors (RFC 9457)

## Rules

1. Return every `4xx` and `5xx` JSON error with `Content-Type: application/problem+json` and the fields `type`, `title`, and `status`. Add `detail` and `instance` when useful.
2. Use the accurate status: `400` malformed request, `401` not signed in, `403` not allowed, `404` not found or hidden, `409` conflict with the current state, `422` valid syntax but invalid data, `429` too many requests (with `Retry-After`), `500` or `503` for failures on the server.
3. Never return `200 OK` for an error, such as `{ "success": false }`.
4. Never put stack traces, SQL, file paths, constraint names, or credentials in a response. Return a trace ID, and keep the details in the logs under that ID.
5. Keep each published `type` URI stable. Changing it breaks clients.

Use `skills/handling-api-errors/SKILL.md` for an example and the checks.
