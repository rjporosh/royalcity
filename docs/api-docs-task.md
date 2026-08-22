# API Documentation — Swagger + Scalar

Adds interactive API documentation for the Notes CRUD API, generated
from OpenAPI JSDoc comments — as two separate UIs, since both were
requested.

## What was added

- `server/config/swagger.js` — builds an OpenAPI 3.0 spec via
  `swagger-jsdoc`, scanning `server/routes/*.js` for `@openapi` JSDoc
  blocks.
- `server/routes/noteRoute.js` — `@openapi` JSDoc comments added above
  each route (request/response schemas, status codes). **Route logic
  itself is untouched** — only comments were added.
- `server/app.js` — mounts the same generated spec two ways:
  - `swagger-ui-express` at `/api-docs`
  - `@scalar/express-api-reference` at `/reference`

## Why two UIs

You asked for both Swagger and Scalar specifically. Rather than
maintaining two hand-written specs, both are generated from the same
`server/config/swagger.js` output, so they can never drift out of sync
with each other — only with the JSDoc comments, which is the single
source of truth.

## Dependencies added

`swagger-jsdoc`, `swagger-ui-express`, `@scalar/express-api-reference` —
all production dependencies, since these UIs are served by the running
app itself (not a build-time tool). No other dependency changed.

## How to view it

```bash
npm install
npm run dev
```
Then open:
- `http://localhost:4006/api-docs` — Swagger UI
- `http://localhost:4006/reference` — Scalar API Reference

Both were verified running in this environment (`200 OK`, correct page
titles: "Swagger UI" / "Scalar API Reference"), and the Notes API itself
was re-tested afterward (`POST /api/v1/notes` still returns
`201 Created`) to confirm nothing broke.

## What was NOT changed

- No Notes CRUD controller logic changed — only route-file JSDoc
  comments were added.
- No other route (`user`, `product`, `order`, `payment`) was documented
  or touched — this pass is scoped to the Notes API per Task 4.
