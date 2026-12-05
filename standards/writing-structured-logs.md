---
id: writing-structured-logs
description: 'Write logs as JSON, so you can search and filter them.'
labels: [code]
---

# Logging

> Write logs as JSON, so you can search and filter them.

---

## Purpose

With structured logs, you can find every event of one kind, or follow one request across services.

## Prerequisites

- Your application runs as a service. A command-line tool can write normal text.

## Dependencies

- A JSON logger, such as [Pino](https://getpino.io/)

---

## Write a log line

### Correct way

```ts
logger.info({ orderId, durationMs }, 'order created');
```

Keep the message fixed, and put the values that change in their own fields.

### Bad way

```ts
console.log(`Order ${orderId} created in ${durationMs} ms`);
```

## Choose the level

### Correct way

| Level   | Use it for                                    |
| ------- | --------------------------------------------- |
| `debug` | Details for finding a problem                 |
| `info`  | Normal events, such as a start or a finish    |
| `warn`  | Something odd that the service recovered from |
| `error` | An operation that failed                      |
| `fatal` | A failure that stops the service              |

### Bad way

Logging everything as `error`, so nobody reads the alerts.

## Protect private data

### Correct way

Set up the logger to hide passwords, tokens, cookies, and personal data.

### Bad way

Logging whole requests and responses.

---

## Examples

```json
{
  "timestamp": "2026-03-14T09:26:53Z",
  "level": "info",
  "service": "orders",
  "trace_id": "4bf92f3577b34da6a3ce929d0e0e4736",
  "message": "order created",
  "orderId": "A-1042",
  "durationMs": 87
}
```

---

## Verification

```bash
node dist/index.js | head -n 1 | node -e "JSON.parse(require('fs').readFileSync(0, 'utf8'))"
```

The command finishes without an error.

## Troubleshooting

| Problem                                      | Solution                                                    |
| -------------------------------------------- | ----------------------------------------------------------- |
| The logs are hard to read during development | Use a formatter such as `pino-pretty` on your machine only. |
| A password appears in the logs               | Hide that field in the logger, then replace the password.   |

## Related

- [Errors in TypeScript](./handling-typescript-errors.md): Handle errors without losing their original cause.
- [Secrets](./managing-secrets.md): Keep passwords, keys, and tokens out of Git, logs, and the browser.
- [API errors](./handling-api-errors.md): Return every API error in the same format.
