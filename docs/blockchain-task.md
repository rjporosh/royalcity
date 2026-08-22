# Blockchain Task — PropertyRegistry API

Adds a read-only backend API that fetches live data from a purpose-built
smart contract, satisfying the assessment's "Blockchain Task": *add a new
API into the existing backend that fetches info from a smart contract you
made yourself, on an EVM chain.*

## Smart contract

`contracts/PropertyRegistry.sol` — a minimal Solidity 0.8.20 contract that
fits RoyalCity's real-estate theme:

- `owner` — the deploying address.
- `addProperty(name, location, priceInWei, totalShares)` — owner-only write
  that registers a property. Used by `scripts/deploy.js` to seed demo data;
  not exposed by the API (the task only requires reads).
- `getProperty(id)` — public read that returns a property's fields.
- `propertyCount()` — public read of how many properties exist.

## Network

A **local Hardhat Network** node (chain id `31337`) is used instead of a
public testnet like the old Rinkeby/Ropsten — those networks are long
deprecated. This keeps the demo fully reproducible and offline: no faucet,
no API key, no external RPC provider needed.

The same code works against any EVM chain (Sepolia, Polygon, etc.) — just
point `BLOCKCHAIN_RPC_URL` / `BLOCKCHAIN_CONTRACT_ADDRESS` at a real
deployment.

## Deployment / setup

Compilation uses the `solc` npm package directly (its wasm compiler ships
inside the npm package itself) rather than `npx hardhat compile`, because
Hardhat's default compiler manager downloads a native solc binary from
`binaries.soliditylang.org`, which may be unreachable in restricted/offline
environments.

```bash
# 1. Install dependencies (includes hardhat + solc as devDependencies)
npm install --verbose

# 2. Compile the contract -> server/blockchain/PropertyRegistry.json
npm run blockchain:compile

# 3. In one terminal: start a local test chain
npm run blockchain:node

# 4. In another terminal: deploy + seed sample properties
npm run blockchain:deploy
```

Step 4 prints the deployed contract address and writes it to
`server/blockchain/deployedContract.json` for local-dev convenience.

No private key is hardcoded anywhere: Hardhat Network exposes its built-in
test accounts as *unlocked* JSON-RPC accounts, so `scripts/deploy.js` signs
via `provider.getSigner(0)` with no key material at all. This is safe only
because it's a local, throwaway test chain with well-known public test
funds — never do this against a real network.

## Configuration

Copy `server/config/blockchain.env.example` into a `.env` at the project
root (or export the vars in your shell):

```
BLOCKCHAIN_RPC_URL=http://127.0.0.1:8545
BLOCKCHAIN_CONTRACT_ADDRESS=0x...   # printed by npm run blockchain:deploy
```

Both are optional for local development — if unset, the backend falls back
to `server/blockchain/deployedContract.json` (written by the deploy
script), so you can skip the `.env` step entirely for local demos.

## API endpoints

All under `/api/v1`, registered in `server/app.js`:

| Method | Path                         | Description                                  |
|--------|------------------------------|-----------------------------------------------|
| GET    | `/blockchain/status`         | RPC URL, contract address, network, property count |
| GET    | `/blockchain/properties`     | All properties currently on-chain            |
| GET    | `/blockchain/properties/:id` | A single property by id                      |

### Example request

```
GET http://localhost:4006/api/v1/blockchain/properties/1
```

### Example response

```json
{
  "success": true,
  "property": {
    "id": 1,
    "name": "Harborview Residences",
    "location": "Miami, FL",
    "priceInWei": "2500000000000000000",
    "priceEth": "2.5",
    "totalShares": 1000,
    "availableShares": 1000,
    "active": true
  }
}
```

Errors: `400` for a non-numeric id, `404` if no property exists with that
id on-chain, `503` if the RPC endpoint can't be reached.

## How it works (backend side)

- `server/blockchain/blockchainService.js` builds an `ethers.js` v5
  `JsonRpcProvider` + read-only `Contract` instance from the resolved
  config, and exposes `getProperty`, `getAllProperties`,
  `getPropertyCount`, `getNetworkInfo`.
- `server/controllers/blockchainController.js` validates input and calls
  the service, translating "property does not exist" into a 404 and any
  RPC failure into a 503.
- `server/routes/blockchainRoute.js` wires the three endpoints, following
  the same router pattern as `noteRoute.js`.

## Tests

`server/tests/blockchain.test.js` uses Node's built-in `node --test`
runner (no new test-framework dependency) against a mocked contract object,
so tests run without a live chain:

```bash
npm run test:blockchain
```

## What was NOT changed

- Notes CRUD (`noteRoute.js` / `noteController.js`) — untouched.
- No production dependency was added; `ethers` was already present.
  `hardhat` and `solc` were added as **devDependencies** only (needed to
  compile/deploy the contract, not to run the API itself).
