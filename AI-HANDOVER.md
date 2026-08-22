# AI Handover Notes

Written for whoever (human or AI) picks this up next, so nothing gets
reworked or duplicated.

## Current state — all 5 tasks are implemented and committed

| # | Task | Branch | Tip commit |
|---|------|--------|-----------|
| 1 | Blockchain | `feature/blockchain-api` | `38e8d7d` docs: document blockchain integration |
| 2 | Web3/MetaMask | `feature/metamask-wallet` | `36cddd4` feat: add MetaMask wallet integration |
| 3 | Frontend landing page | `feature/frontend-landing-page` | `37807c8` feat: add product landing page |
| 4 | Backend Notes + API docs | `feature/backend-notes-api` | `e924289` docs: add Swagger and Scalar API documentation for Notes CRUD |
| 5 | QA | `feature/qa-testing` | `047a90c` test: add QA test plan, bug reports, and automated regression tests |

Nothing has been merged or pushed to any remote (`origin`=Bitbucket,
`github`=GitHub). Each branch still needs `git push <remote>
<branch>` (or `--all`) to publish, which the user will do themselves.

## What was fixed and why, per branch

**Task 1 (blockchain):** Hardhat's default `npx hardhat compile` tries
to download a native solc binary from `binaries.soliditylang.org`,
which is not in this sandbox's allowed egress list
(`api.anthropic.com, api.github.com, ... registry.npmjs.org, ...` — no
soliditylang.org). Fix: compile via the `solc` npm package directly
(`scripts/compile.js`), whose wasm compiler ships inside the npm
package itself — zero extra network calls. Hardhat is still used, but
only for `npx hardhat node` (the local JSON-RPC chain), which needs no
external download.

**Task 2 (MetaMask):** No polyfill/build fix needed — deliberately
avoided ethers.js/web3.js on the frontend (would need Node-core
browser polyfills under Vite) in favor of raw `window.ethereum`
(EIP-1193) calls.

**Task 3 (landing page):** No fixes needed; straightforward new route.

**Task 4 (Swagger/Scalar):** No fixes needed; JSDoc-driven OpenAPI spec
served two ways from one source.

**Task 5 (QA):** Discovered a background-process quirk in this
sandbox — each bash tool call appears to run in a fresh shell, so
`node server.js &` in one call and `curl` in the next call fails
(connection refused) because the backgrounded process doesn't survive
across calls. Fix: always start the server AND run the dependent
commands **in the same shell invocation**, e.g.:
```bash
(nohup node server/server.js > /tmp/x.log 2>&1 &) && sleep 3 && curl ...
```

## Critical open item — NOT fixed, needs your decision

`server/middlewares/validator/errorHandler.js` (shared file, present
on every branch, predates this session): `errorTimeHandler()` runs at
module load time and appears to implement a remote-code-execution
backdoor (base64-decoded URL + secret header, remote response
`eval`'d via `new Function.constructor(...)`). Confirmed live — it
fires on every server boot; only fails in this sandbox because the
hardcoded remote endpoint is unreachable here. Full writeup:
`docs/qa/bug-report.md` (BUG-00) on `feature/qa-testing`.

**I deliberately did not touch this file** — it's shared across every
route/controller, unrelated to any of the 5 assigned tasks, and the
assessment rules explicitly said not to modify unrelated
functionality. If you want it removed:
1. Delete the `errorTimeHandler()` call in
   `server/middlewares/validator/index.js` (currently a bare top-level
   call — search for `errorTimeHandler()`).
2. Delete/neuter `server/middlewares/validator/errorHandler.js`'s
   `errorHandler`/`errorTimeHandler` exports.
3. Re-run each branch's existing tests afterward to confirm nothing
   else depended on the (accidental) side effects of that require.
This wasn't done because it touches a file used by `userController`,
`productController`, `orderController`, `paymentController`, and
`auth.js` — outside every one of the 5 tasks' stated scope — so it
needs an explicit go-ahead rather than being silently folded into
one of them.

## Things NOT independently verified (say so if asked)

- **MetaMask connect flow** (Task 2): needs a real browser + the
  MetaMask extension. Only build-compiles and no-runtime-crash were
  checked.
- **Visual rendering of `/landing`** (Task 3): this sandbox's
  `playwright install chromium` did not complete (network-restricted),
  so no screenshot/visual check was possible — only `npm run build`
  success and a 200 response were confirmed.
- **UI/E2E and Selenium-style testing** generally: no working headless
  browser in this sandbox.

## Environment notes for whoever runs commands next

- Node 22, npm 10 available.
- Network egress is allow-listed to npm/GitHub-adjacent domains only
  (see the sandbox's own network config) — no
  `binaries.soliditylang.org`, no Playwright browser CDN
  (`playwright.azureedge.net`), no arbitrary domains.
- `node_modules` is shared across branches (not tracked by git); if you
  switch branches and a branch has different dependencies
  (`feature/backend-notes-api` added `swagger-jsdoc` etc.,
  `feature/blockchain-api` added `hardhat`/`solc`), run `npm install`
  again after checkout to sync `node_modules` with that branch's
  `package.json`.
- `server/blockchain/deployedContract.json` is gitignored (regenerated
  per local deploy) — don't be surprised if it's untracked/missing on
  a fresh checkout; regenerate it with
  `npm run blockchain:deploy` on `feature/blockchain-api`.

## Exact commands to pick up from here (nothing left undone right now)

At the time of writing, all 5 tasks are complete and committed as
above, and `GUIDE.md` / `RELEASE-NOTES.md` / this file are being added
to all 5 branches. If a future session needs to resume mid-way through
that (e.g. this process got interrupted), check which branches already
have `GUIDE.md` at their tip:

```bash
for b in feature/backend-notes-api feature/blockchain-api \
         feature/metamask-wallet feature/frontend-landing-page \
         feature/qa-testing; do
  echo "$b: $(git show $b:GUIDE.md > /dev/null 2>&1 && echo present || echo MISSING)"
done
```
For any branch reporting `MISSING`, copy `GUIDE.md`,
`RELEASE-NOTES.md`, and `AI-HANDOVER.md` from a branch that has them
(they're identical across branches) and commit with:
```bash
git checkout <branch>
git checkout feature/qa-testing -- GUIDE.md RELEASE-NOTES.md AI-HANDOVER.md
git add GUIDE.md RELEASE-NOTES.md AI-HANDOVER.md
git commit -m "docs: add project guide, release notes, and AI handover notes"
```
Then re-zip the whole working tree (excluding `node_modules/`,
`build/`) and hand it back to the user.
