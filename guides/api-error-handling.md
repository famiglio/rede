---
id: api-error-handling
description: 'Return every API error in the same format.'
labels: [code, errors]
---

# API errors

> Return every API error in the same format.

---

## Purpose

Clients can then handle all errors with the same code. The format is Problem Details, from [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457).

## Prerequisites

- Your API returns JSON over HTTP.

## Dependencies

- None

---

## Choose the status code

### Correct way

| Code         | Meaning                                                      |
| ------------ | ------------------------------------------------------------ |
| `400`        | The request is malformed                                     |
| `401`        | The user is not signed in                                    |
| `403`        | The user is not allowed to do this                           |
| `404`        | It does not exist, or you do not want to reveal that it does |
| `409`        | It conflicts with the current state                          |
| `422`        | The data is well formed but not valid                        |
| `429`        | Too many requests; add a `Retry-After` header                |
| `500`, `503` | Something failed on your side                                |

### Bad way

```http
HTTP/1.1 200 OK

{ "success": false }
```

## Write the details

### Correct way

Return a short explanation and a trace ID. Keep the technical details in your logs, under the same ID.

### Bad way

- Stack traces, SQL, or file paths in the response.
- Changing a `type` that clients already use.

---

## Examples

```http
HTTP/1.1 409 Conflict
Content-Type: application/problem+json

{
  "type": "https://example.com/problems/email-taken",
  "title": "Email already in use",
  "status": 409,
  "detail": "Another account uses this email address.",
  "traceId": "4bf92f3577b34da6"
}
```

---

## Verification

```bash
curl -i http://localhost:3000/missing
```

The status is `404`, and the type is `application/problem+json`.

## Troubleshooting

| Problem                                  | Solution                                          |
| ---------------------------------------- | ------------------------------------------------- |
| The framework returns its own error page | Add a handler for errors and for unknown routes.  |
| You cannot find the cause of a `500`     | Search the logs for the trace ID in the response. |

## Related

- [Errors in TypeScript](./error-handling-typescript.md): Handle errors without losing their original cause.
- [Input validation](./input-validation-boundaries.md): Check data when it enters your system, so the rest of the code can trust it.
- [Logging](./structured-logging.md): Write logs as JSON, so you can search and filter them.
