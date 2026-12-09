# Return API Errors

Read this to fix the error responses of an HTTP API.

Clients handle every error with the same code when every error has the same shape: [RFC 9457 Problem Details](https://www.rfc-editor.org/rfc/rfc9457).

## Steps

1. **Add one error handler** for the whole API, and one for unknown routes, so the framework never returns its own error page (EH-8).

2. **Return Problem Details** with `Content-Type: application/problem+json` (EH-8):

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

   - `type`: a stable URI for the kind of problem, or `about:blank` when the status says enough.
   - `title`: a short summary that does not change between occurrences.
   - `status`: the same code as the response.
   - `detail`: a safe explanation of this occurrence.

3. **Choose the accurate status code** from the table of the error-handling standard (EH-9). Never return `200 OK` for an error, such as `{ "success": false }` (EH-10).

4. **Keep internals out** (EH-11). For a `500`, return a generic `detail` and the trace ID, and log the error with its cause under the same ID, with the `add-structured-logs` skill.

5. **Keep each `type` URI stable** (EH-12): clients branch on it.

6. **Test the error responses:** the status, the content type, and that a `500` holds no stack trace, SQL or file path.

## Verification

```sh
curl -sS -i http://localhost:3000/does-not-exist | grep -i '^content-type'
```

It prints `application/problem+json`, and the tests of step 6 pass.
