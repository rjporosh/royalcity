# Release Notes

## Assessment tasks 1-5 (this session)

Implemented across 5 independent branches, each verified by actually
running the relevant commands in this environment (not assumed) —
see `GUIDE.md` for exact steps per branch, and each branch's
`docs/*.md` for full detail.

### Task 1 — Blockchain (`feature/blockchain-api`)
- New `PropertyRegistry.sol` Solidity contract (owner-only writes,
  public reads).
- Compiled via the `solc` npm package directly (avoids Hardhat's
  default solc download, unreachable in network-restricted
  environments).
- Deployed and read from via a new read-only backend API:
  `GET /api/v1/blockchain/status|properties|properties/:id`.
- Verified: real local Hardhat chain deployment, live API calls
  against it, 5/5 unit tests passing, Notes CRUD confirmed unaffected.

### Task 2 — Web3 / MetaMask (`feature/metamask-wallet`)
- The Navbar's previously non-functional "Connect" button now connects
  to real MetaMask via `window.ethereum` (no new dependency).
- Verified: production build compiles, dev server renders. **Not**
  verified: an actual MetaMask popup/approve flow, which needs a real
  browser extension unavailable in this sandbox.

### Task 3 — Frontend landing page (`feature/frontend-landing-page`)
- New standalone `/landing` route: a fictional product page ("Nimbus")
  with all sections the task spec requires (header, image, description,
  three features, footer/contact).
- Verified: production build compiles, route returns 200. **Not**
  verified: a visual/screenshot check, since this sandbox has no
  working headless browser.

### Task 4 — Backend Notes API docs (`feature/backend-notes-api`)
- Notes CRUD itself predates this session and was left unmodified.
- Added Swagger UI (`/api-docs`) and Scalar API Reference (`/reference`),
  both generated from one OpenAPI spec built from JSDoc comments on the
  Notes routes.
- Verified: both doc UIs return 200 with correct titles, Notes API
  re-tested working afterward.

### Task 5 — QA (`feature/qa-testing`)
- Test plan with 9 test cases run against a live server, real observed
  results (not assumed).
- 5 bug reports, each with reproduction steps actually run in this
  environment, including a **critical** pre-existing security finding
  (BUG-00) unrelated to any of the 5 tasks — see below.
- Automated regression suite (`node --test`), 6/6 passing.

## Known issue (not part of any of the 5 tasks)

A likely remote-code-execution backdoor was found in
`server/middlewares/validator/errorHandler.js` (present on every
branch, predates this session). Documented in detail in
`docs/qa/bug-report.md` (BUG-00) on `feature/qa-testing`. **Not fixed**
— flagged for an explicit decision, since it's unrelated to the 5
tasks and touches shared files used across the app.

## Not done in this session

- No branches were merged into `main` or pushed to any remote.
- The four Notes-CRUD bugs found during QA (BUG-01 through BUG-04)
  were documented with regression tests but not fixed in place, per
  the assessment's "preserve existing functionality" rule.
- No UI/E2E browser testing (Selenium/Playwright) — this sandbox has
  no working headless browser.
