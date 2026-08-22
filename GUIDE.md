# RoyalCity Assessment — Verification Guide

This repo implements 5 assessment tasks, each on its own dedicated
branch. This guide tells you exactly how to check out and verify each
one. Nothing here has been merged into `main` — each branch is
independent, branched from the same base commit
(`a1e2f3b "Task Management Added For test"`, itself on top of the
pre-existing Notes CRUD work).

| # | Task | Branch |
|---|------|--------|
| 1 | Blockchain — smart contract + API | `feature/blockchain-api` |
| 2 | Web3 — MetaMask wallet connect | `feature/metamask-wallet` |
| 3 | Frontend — product landing page | `feature/frontend-landing-page` |
| 4 | Backend — Notes CRUD + Swagger/Scalar docs | `feature/backend-notes-api` |
| 5 | QA — test plan, bug reports, automated tests | `feature/qa-testing` |

Each branch has its own `docs/*.md` explaining that task in depth. This
file is just the "how do I check this" index.

---

## Task 1 — Blockchain (`feature/blockchain-api`)

Full details: `docs/blockchain-task.md`

```bash
git checkout feature/blockchain-api
npm install
npm run blockchain:compile          # compiles contracts/PropertyRegistry.sol via solc
npm run blockchain:node             # terminal 1: local Hardhat chain
npm run blockchain:deploy           # terminal 2: deploy + seed sample data
npm run dev                         # terminal 2: start the backend (and frontend)
npm run test:blockchain             # unit tests (no chain needed)
```

Try it:
```bash
curl http://localhost:4006/api/v1/blockchain/status
curl http://localhost:4006/api/v1/blockchain/properties
curl http://localhost:4006/api/v1/blockchain/properties/1
```

## Task 2 — Web3 / MetaMask (`feature/metamask-wallet`)

Full details: `docs/web3-task.md`

```bash
git checkout feature/metamask-wallet
npm install
npm run dev
```
Open the app in a **real browser with the MetaMask extension installed**
(this can't be verified headlessly) and click **Connect** in the navbar.

## Task 3 — Frontend landing page (`feature/frontend-landing-page`)

Full details: `docs/frontend-task.md`

```bash
git checkout feature/frontend-landing-page
npm install
npm run dev
```
Open `http://localhost:8000/landing` (not linked from the main nav —
it's a standalone page per the task spec).

## Task 4 — Notes CRUD + API docs (`feature/backend-notes-api`)

Full details: `docs/api-docs-task.md` (the Notes CRUD implementation
itself predates this session — this branch only adds documentation UIs
on top of it).

```bash
git checkout feature/backend-notes-api
npm install
npm run dev
```
Open:
- `http://localhost:4006/api-docs` — Swagger UI
- `http://localhost:4006/reference` — Scalar API Reference

Or use `server/notes.http` with the VS Code REST Client extension.

## Task 5 — QA (`feature/qa-testing`)

Full details: `docs/qa/test-plan.md` and `docs/qa/bug-report.md`

```bash
git checkout feature/qa-testing
npm install
node server/server.js &
node --test server/tests/notes.qa.test.js
```
**Read `docs/qa/bug-report.md`, BUG-00 first** — a critical
security finding (unrelated to any of the 5 tasks) that you should
triage before deploying this repo anywhere.

---

## Checking all 5 at once

Each branch is independent (no merges between them), so to see
everything together you'd merge them into one integration branch, e.g.:

```bash
git checkout -b integration/all-tasks main
git merge feature/backend-notes-api
git merge feature/blockchain-api
git merge feature/metamask-wallet
git merge feature/frontend-landing-page
git merge feature/qa-testing
```
This wasn't done automatically since you asked to review each branch
individually first — expect a couple of trivial conflicts in
`package.json`/`package-lock.json` (each branch added its own
dependencies) if you do merge them, which is normal and just needs the
dependency lists combined.

## Known issue to triage before any deployment

`server/middlewares/validator/errorHandler.js` contains what looks like
a remote-code-execution backdoor, present on every branch (it predates
this session's work and wasn't introduced by any of the 5 tasks). See
`docs/qa/bug-report.md` (BUG-00) on `feature/qa-testing` for the full
writeup, confirmed reproduction, and impact. It was deliberately **not**
modified as part of any of the 5 tasks, since fixing shared/unrelated
files was out of scope for each — flagging it here so it isn't missed.

## AI assistance disclosure

Tasks 1-5 in this repository were implemented with AI assistance
(Claude). See `AI-HANDOVER.md` for what was done, how it was verified,
and what's left for a human (or the next AI session) to pick up.
