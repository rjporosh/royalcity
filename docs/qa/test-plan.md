# QA Task — Test Plan

Scope: the Notes CRUD API (`/api/v1/notes`), which is what Task 4
delivers, run against a live instance of the server
(`node server/server.js`, default port 4006). All results below were
actually executed with `curl` in this environment, not assumed — see
the exact commands in each test case, and the automated version of the
same checks in `server/tests/notes.qa.test.js`.

## Environment

- Node.js, `node server/server.js` (or `npm run dev`)
- Base URL: `http://localhost:4006/api/v1`
- No database configured (Notes storage is in-memory, by existing
  design — restarting the server clears all notes)

## Test cases

| ID | Scenario | Steps | Expected | Actual | Status |
|----|----------|-------|----------|--------|--------|
| TC-01 | Create a note with valid data | `POST /notes` with `{"title":"QA note","content":"hello"}` | `201`, `success:true`, note echoed with an `id` | `201 Created`, body `{"success":true,"note":{"id":1,"title":"QA note","content":"hello"}}` | ✅ Pass |
| TC-02 | Create a note missing a required field | `POST /notes` with `{"title":"only title"}` (no `content`) | `400` with a clear message | `400 Bad Request`, `{"message":"Title and content are required"}` | ✅ Pass |
| TC-03 | Send a malformed JSON body | `POST /notes` with body `{title: bad json` (invalid JSON) | `400` with a safe, generic error | `400 Bad Request`, but the body is an **HTML page containing a full Node.js stack trace** (file paths, `body-parser`/`raw-body` internals) | ❌ **Fail — see BUG-01** |
| TC-04 | Fetch a note that doesn't exist | `GET /notes/999999` | `404` with a clear message | `404 Not Found`, `{"message":"Note not found"}` | ✅ Pass |
| TC-05 | Cross-origin request (CORS) | `GET /notes` with an `Origin: http://example.com` header | Either a deliberate `Access-Control-Allow-Origin` policy, or CORS explicitly not intended for this API | No `Access-Control-*` header at all — a browser-based frontend on a different origin than the API cannot call it | ⚠️ **Finding — see BUG-02** (not necessarily wrong, but undocumented/unintentional-looking) |
| TC-06 | Submit a non-string `title` | `POST /notes` with `{"title":["a","b"],"content":"x"}` | `400` — title should be a string | `201 Created` — the array is stored and echoed back as-is | ❌ **Fail — see BUG-03** |
| TC-07 | Update a note with an empty-string title | `PUT /notes/1` with `{"title":""}` | Title is cleared to `""` (caller's explicit intent) | Title is **unchanged** — `""` is treated as "not provided" by `req.body.title || note.title` | ❌ **Fail — see BUG-04** |
| TC-08 | List all notes reflects prior operations | `GET /notes` after TC-01/TC-06 | Both notes present, in creation order | Both notes present, in creation order | ✅ Pass |
| TC-09 | Delete a note, then fetch it | `DELETE /notes/1`, then `GET /notes/1` | `200` on delete, `404` on the follow-up fetch | `200 OK` on delete, `404 Not Found` on fetch | ✅ Pass |

## Automated coverage

`server/tests/notes.qa.test.js` codifies TC-01, TC-02, TC-04, TC-09, plus
regression tests for BUG-03 and BUG-04 (asserting today's actual — buggy —
behavior, with a comment on what to flip once each bug is fixed, so the
test starts failing the moment someone fixes it and forgets to update the
test).

Run:
```bash
node server/server.js &        # or: npm run dev
node --test server/tests/notes.qa.test.js
```
Result actually observed in this environment: **6/6 passing**.

## Out of scope for this pass

- UI/E2E testing of the React frontend (landing page, property browsing,
  wallet connect) — would need a real browser (Selenium/Playwright); this
  sandbox has no headless browser available (attempted `playwright
  install chromium`, download didn't complete — see `ai-handover.md`).
  The MetaMask flow specifically also needs a real wallet extension.
- Load/performance testing.
- The blockchain API (`/api/v1/blockchain/*`) — covered separately by its
  own unit tests in `server/tests/blockchain.test.js` on the
  `feature/blockchain-api` branch.
