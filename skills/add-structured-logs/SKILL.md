---
name: add-structured-logs
description: Set up and write structured logs in a service - one logger that writes one JSON object per line on stdout, with an ISO time, level names, static messages with the values in fields, the service and trace IDs, errors logged once as objects with their cause, and secrets and personal data redacted - with pino in Node.js. Use when the user adds logging to a service, chooses a log level, reviews log calls, replaces console.log in a service, or finds a token, a cookie or a password in the logs.
license: MIT
compatibility: The examples use pino 10 and Node.js.
metadata:
  author: famiglio
  standard: logging
---

# Add Structured Logs

Make every log line of a service a JSON object that can be queried, with no secrets in it, as the logging standard says. Command-line tools write for people instead.

<!-- famiglio:requirements:start logging -->
<!-- Copied from the logging standard by `pnpm sync:skills`. Do not edit. -->

- **LG-1** (must) In services, log through one logger as one JSON object per line on `stdout`. Never use `console.log`.
- **LG-2** (must) Write on each line an ISO 8601 UTC `time`, a `level`, a static `message`, the `service`, and the `trace_id` when there is one, with the same field names in every service.
- **LG-3** (must) Keep the message static, and put the values in fields: `logger.info({ orderId, durationMs }, 'order created')`.
- **LG-4** (must) Use the levels consistently: `debug` for diagnostics, `info` for milestones, `warn` for problems the code recovers from, `error` for failed operations, and `fatal` for errors that stop the process.
- **LG-5** (must) Log errors as objects, with their type, message, stack and cause.
- **LG-6** (must) Redact credentials, authorization headers, cookies and personal data in the configuration of the logger.
- **LG-7** (must not) Log full request or response bodies, or large arrays, at `info` on hot paths.
- **LG-8** (should) Log an error once, where it is handled, not at every layer it passes through.

<!-- famiglio:requirements:end -->

## Steps

1. **Read how the service logs:** the logger, its configuration, and the calls to it and to `console`:

   ```sh
   git grep -nE 'console\.(log|info|warn|error|debug)\(' -- '*.ts' '*.js' '*.mjs' ':!tests/' ':!scripts/' || echo "No console calls."
   ```

   A command-line tool or a build script keeps writing to `stdout` and `stderr` for people (EH-6): stop here for it.

2. **Install the logger package** before configuring it:

   ```sh
   pnpm add pino
   ```

3. **Configure one logger** for the service, in one module that the rest imports (LG-1, LG-2, LG-5, LG-6):

   ```ts
   import pino from 'pino';

   export const logger = pino({
     base: { service: 'orders' },
     messageKey: 'message',
     timestamp: pino.stdTimeFunctions.isoTime,
     formatters: { level: (label) => ({ level: label }) },
     serializers: { err: pino.stdSerializers.errWithCause },
     redact: [
       'req.headers.authorization',
       'req.headers.cookie',
       '*.password',
       '*.token',
       '*.email',
     ],
   });
   ```

   It writes one line per event on `stdout`, with an ISO 8601 UTC `time`, the `level` as a name, the `service` and the `message`. Redacted values become `[Redacted]`. Add every field of the project that holds credentials or personal data to `redact`.

4. **Add the trace ID** of each request with a child logger, and use it in the handler (LG-2):

   ```ts
   const log = logger.child({ trace_id: traceId });
   ```

5. **Replace each `console` call** with the logger, with a static message and the values in fields (LG-1, LG-3):

   ```ts
   log.info({ orderId, durationMs }, 'order created');
   ```

   Never build the message from values: ``log.info(`order ${id} created`)`` cannot be grouped or searched.

6. **Choose the level** (LG-4): `debug` for diagnostics, `info` for milestones, `warn` for problems the code recovers from, `error` for failed operations, and `fatal` before the process stops.

7. **Log each error once, as an object,** where it is handled, under `err` (LG-5, LG-8, EH-7):

   ```ts
   log.error({ err: error, orderId }, 'order failed');
   ```

   Remove the logs of the layers that only rethrow. Fix errors without a cause with the `harden-error-handling` skill.

8. **Keep hot paths small** (LG-7): no full request or response bodies, and no large arrays, at `info`.
9. **Check** the result. Run the search of step 1 again, then the checks and the tests:

   ```sh
   pnpm lint:check
   pnpm test
   ```

   Start the service and send it a request with an `Authorization` header: each line parses as JSON with the fields of step 2 and a `trace_id`, an error shows its stack and cause, and the header shows as `[Redacted]`.
