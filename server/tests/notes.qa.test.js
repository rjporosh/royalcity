/**
 * QA automation: exercises the Notes CRUD API end-to-end over HTTP against
 * a running instance of the server. This is what backs the results in
 * docs/qa/test-plan.md.
 *
 * Prerequisites: the server must already be running (npm run dev, or
 * node server/server.js) on BASE_URL below.
 *
 * Run:
 *   node --test server/tests/notes.qa.test.js
 */
const test = require("node:test");
const assert = require("node:assert/strict");

const BASE_URL = process.env.QA_BASE_URL || "http://localhost:4006/api/v1";

async function api(method, path, body) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    // non-JSON error page (see TC-03 below) — tests that expect this
    // handle a null body themselves.
  }
  return { status: res.status, body: json };
}

test("TC-01: create a note with valid title+content returns 201", async () => {
  const { status, body } = await api("POST", "/notes", { title: "QA note", content: "hello" });
  assert.equal(status, 201);
  assert.equal(body.success, true);
  assert.equal(body.note.title, "QA note");
});

test("TC-02: create a note missing content returns 400", async () => {
  const { status, body } = await api("POST", "/notes", { title: "only title" });
  assert.equal(status, 400);
  assert.match(body.message, /required/i);
});

test("TC-04: fetching a non-existent note id returns 404", async () => {
  const { status, body } = await api("GET", "/notes/999999");
  assert.equal(status, 404);
  assert.match(body.message, /not found/i);
});

test("BUG-03 regression: title accepts a non-string value (array) without validation", async () => {
  const { status, body } = await api("POST", "/notes", { title: ["a", "b"], content: "x" });
  // Documenting current (buggy) behavior: this currently succeeds. Once
  // BUG-03 is fixed to reject non-string titles with 400, flip this
  // assertion to `assert.equal(status, 400)`.
  assert.equal(status, 201);
  assert.deepEqual(body.note.title, ["a", "b"]);
});

test("BUG-04 regression: updating with an empty-string title silently keeps the old title", async () => {
  const created = await api("POST", "/notes", { title: "Before", content: "c" });
  const id = created.body.note.id;

  const updated = await api("PUT", `/notes/${id}`, { title: "" });
  // Documenting current (buggy) behavior: `req.body.title || note.title`
  // treats "" as falsy, so the title is NOT cleared as a caller would
  // expect. Once fixed, this should assert `updated.body.note.title === ""`.
  assert.equal(updated.body.note.title, "Before");
});

test("delete then get: deleted note id returns 404 afterwards", async () => {
  const created = await api("POST", "/notes", { title: "to-delete", content: "c" });
  const id = created.body.note.id;

  const del = await api("DELETE", `/notes/${id}`);
  assert.equal(del.status, 200);

  const getAfter = await api("GET", `/notes/${id}`);
  assert.equal(getAfter.status, 404);
});
