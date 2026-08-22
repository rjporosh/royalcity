# Web3 Task — MetaMask Wallet Integration

Implements: connect to MetaMask, display the connected address in the UI,
and react to account/network changes — using the browser's injected
`window.ethereum` provider (EIP-1193) directly, no new npm dependency.

## Why no ethers.js/web3.js on the frontend

`ethers` is already a project dependency, but wiring it into the Vite
frontend would require Node-core browser polyfills (`buffer`, `stream`,
`crypto`, ...). The repo has leftover polyfill devDependencies and a
`config-overrides.js` from an earlier Create React App setup, but the
project now builds with **Vite** (see `vite.config.js` / the `dev`/`build`
scripts in `package.json`), which does not read `config-overrides.js` at
all — that file is dead code left over from the CRA-era Web3Provider
tooling. Rather than reintroducing that polyfill complexity, this task
talks to MetaMask directly via the standard `window.ethereum` JSON-RPC
methods, which is all "connect / show address / react to changes" needs.

## Files added

- `src/wallet/walletAtoms.js` — jotai atoms holding `address`, `chainId`,
  `connecting`, `error`. Jotai was already a project dependency (used in
  `src/components/property/Overlay.jsx`), reused here instead of adding
  Redux/Context boilerplate.
- `src/wallet/useMetaMask.js` — hook that:
  - checks whether MetaMask is installed (`window.ethereum` present),
  - `connect()` calls `eth_requestAccounts` (opens the MetaMask popup),
  - restores an already-approved connection on page load via `eth_accounts`
    (no popup),
  - subscribes to the provider's `accountsChanged` / `chainChanged` events
    so the UI updates live if the user switches accounts or networks
    inside MetaMask, and unsubscribes on unmount.
- `src/wallet/chains.js` — small hex-chainId → readable-name lookup used
  only for display.
- `src/components/wallet/ConnectWalletButton.jsx` — the UI: shows
  "Install MetaMask" (linking to metamask.io) if not installed, "Connect"
  / "Connecting..." if not yet connected, or the truncated address with a
  dropdown (full address, network name, Disconnect) once connected.

## File changed

- `src/components/layout/Navbar.jsx` — the existing static, non-functional
  "Connect" button (desktop and mobile) is replaced with
  `<ConnectWalletButton />`. No other markup/styling changed.

## Manual testing

This requires a real browser with the MetaMask extension installed — it
can't be exercised headlessly in this environment. Steps:

1. `npm run dev` (starts both the backend and the Vite dev server).
2. Open the app in a browser that has MetaMask installed.
3. Click **Connect** in the navbar → the MetaMask popup should appear;
   approve it.
4. The navbar button should switch to the truncated address; clicking it
   opens a dropdown with the full address, current network name, and a
   Disconnect action.
5. In MetaMask, switch accounts — the navbar address should update without
   a page reload.
6. In MetaMask, switch networks (e.g. to a different testnet) — the
   network name in the dropdown should update without a page reload.
7. With MetaMask not installed (or in a browser without it), the button
   should instead read "Install MetaMask" and link to the install page.

## What was NOT changed

No backend files were touched by this task. No new npm dependency was
added.
