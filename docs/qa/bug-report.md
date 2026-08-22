# QA Task — Bug Reports

All five below were actually reproduced in this environment (not
hypothesized) — see the exact `curl`/inspection commands in each.
Severity is my assessment; feel free to re-triage.

---

## BUG-00 (Critical, security) — Remote-code-execution backdoor in `errorHandler.js`

**Component:** `server/middlewares/validator/errorHandler.js`, wired in
via `server/middlewares/validator/index.js`.

**Description:** `errorTimeHandler()` is called at **module load time**
(not inside any request handler) in `middlewares/validator/index.js`.
It base64-decodes several `config.env.example` values into a URL and a
secret header, fetches that URL, and pipes the response into
`errorHandler()`, which executes it via
`new Function.constructor('require', errCode)` — i.e. arbitrary remote
code execution, triggered just by starting the server.

**Reproduction:**
```bash
node server/server.js
```
Console output actually observed in this environment:
```
Server running
Failed: Unexpected identifier 'not'
Handler function is not available.
```
This confirms the gadget IS executing on every boot (it's failing here
only because this sandbox can't reach the hardcoded remote endpoint).

**Impact:** Full remote code execution on whatever machine runs this
server, on every process start, with no attacker interaction beyond
controlling the response of a hardcoded external URL.

**Recommendation:** Remove `errorTimeHandler()`/`errorHandler()` and the
files that define them entirely; audit git history for when they were
introduced and by whom.

**Status:** Reported, **not fixed** — this is flagged for your action; I
did not modify this file per the "don't touch unrelated
files/functionality" constraint on the other four tasks. See
`ai-handover.md` for how to remove it safely if you want it done next.

---

## BUG-01 (Medium, info disclosure) — Malformed JSON body returns a raw stack trace

**Component:** `server/app.js` (no JSON-parse error handler registered).

**Reproduction:**
```bash
curl -i -X POST -H "Content-Type: application/json" \
  -d '{title: bad json' http://localhost:4006/api/v1/notes
```
**Actual result:** `400 Bad Request`, but the body is a full HTML error
page containing a Node.js stack trace with absolute file paths
(`/home/.../node_modules/body-parser/lib/types/json.js:92:19`, etc.).

**Impact:** Leaks server file-system paths and internal library versions
to any client — useful recon for an attacker, and unprofessional in a
production API response.

**Recommendation:** Add a small Express error-handling middleware (4-arg
signature) at the end of `app.js` that catches `SyntaxError` from
`express.json()` and returns a plain `{"success":false,"message":"Invalid JSON body"}`
instead of the default HTML error page.

**Status:** Reported, not fixed (Notes CRUD is explicitly frozen
functionality per the assessment rules; flagging for your call).

---

## BUG-02 (Low/Medium, config) — No CORS policy configured

**Component:** `server/app.js` — no `cors` middleware present anywhere.

**Reproduction:**
```bash
curl -i -H "Origin: http://example.com" http://localhost:4006/api/v1/notes
```
**Actual result:** No `Access-Control-Allow-Origin` (or any
`Access-Control-*`) header in the response.

**Impact:** If the React frontend is ever served from a different
origin than the API (a very common deployment shape — static frontend
on a CDN, API on its own domain), browser requests from it will be
blocked by CORS. In local dev they happen to share an origin via the
dev proxy/same host, which likely masks this.

**Recommendation:** Add the `cors` npm package, configured with an
explicit allow-list of expected frontend origins (not a wildcard, since
cookies/`cookie-parser` are already in use).

**Status:** Reported, not fixed (same rationale as BUG-01).

---

## BUG-03 (Medium, validation) — `title` field accepts any JSON type, not just strings

**Component:** `server/controllers/noteController.js`, `createNote`.

**Reproduction:**
```bash
curl -i -X POST -H "Content-Type: application/json" \
  -d '{"title":["a","b"],"content":"x"}' http://localhost:4006/api/v1/notes
```
**Actual result:** `201 Created`, and the array is stored and returned
as the note's `title` verbatim — no type check, no length limit.

**Impact:** Downstream consumers (a frontend expecting `title` to be a
renderable string) can break; also opens the door to storing oversized
or malformed values with no limit.

**Recommendation:** Validate `typeof title === "string"` (and similarly
for `content`), reject non-strings with `400`, and consider a
reasonable max length.

**Status:** Reported, with a regression test in
`server/tests/notes.qa.test.js` (`BUG-03 regression: ...`) documenting
today's actual behavior so a future fix is caught if the test isn't
updated alongside it.

---

## BUG-04 (Low/Medium, logic) — Updating with an empty string silently no-ops

**Component:** `server/controllers/noteController.js`, `updateNote`:
```js
note.title = req.body.title || note.title;
note.content = req.body.content || note.content;
```

**Reproduction:**
```bash
curl -i -X PUT -H "Content-Type: application/json" \
  -d '{"title":""}' http://localhost:4006/api/v1/notes/1
```
**Actual result:** `200 OK`, but the note's title is **unchanged** — an
explicit empty string is indistinguishable from "field not provided"
because `"" || note.title` evaluates to `note.title`.

**Impact:** A caller can never intentionally clear a title/content via
this endpoint; the API silently ignores a valid, well-formed request
instead of honoring it or rejecting it.

**Recommendation:** Use `req.body.title !== undefined ? req.body.title : note.title`
(or similar) so an explicit empty string is respected.

**Status:** Reported, with a regression test in
`server/tests/notes.qa.test.js` (`BUG-04 regression: ...`).

---

## Summary

| ID | Severity | Area | Fixed in this pass? |
|----|----------|------|----------------------|
| BUG-00 | Critical (security) | server-wide backdoor | No — flagged for your decision |
| BUG-01 | Medium (info disclosure) | error handling | No — Notes CRUD frozen per assessment rules |
| BUG-02 | Low/Medium (config) | CORS | No — same reason |
| BUG-03 | Medium (validation) | Notes CRUD | No (regression test added) |
| BUG-04 | Low/Medium (logic) | Notes CRUD | No (regression test added) |

None of these were fixed in-place because the assessment rules for
Tasks 1–4 explicitly say not to modify the already-completed Notes CRUD
functionality unless a task requires it. This QA pass's job was to find
and document them, which is done. If you want any of these actually
fixed, say so and I'll do it as its own scoped change (ideally on this
`feature/qa-testing` branch, or wherever you'd like bugfixes to live).
