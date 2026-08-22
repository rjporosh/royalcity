/**
 * Minimal Hardhat config for the blockchain-task demo.
 *
 * This config is only used to run the local Hardhat Network JSON-RPC node
 * (`npx hardhat node`). Contract compilation is handled separately by
 * `scripts/compile.js` using the `solc` npm package directly, so the
 * `solidity` field below is not exercised by `npx hardhat compile` in this
 * workflow, but is required by Hardhat's config schema.
 */
module.exports = {
  solidity: "0.8.20",
  networks: {
    hardhat: {
      chainId: 31337,
    },
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 31337,
    },
  },
};
