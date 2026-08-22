/**
 * Read-only ethers.js client for the PropertyRegistry smart contract.
 *
 * Configuration:
 *   BLOCKCHAIN_RPC_URL         JSON-RPC endpoint of the target chain.
 *   BLOCKCHAIN_CONTRACT_ADDRESS  Address the PropertyRegistry was deployed to.
 *
 * Both are read from process.env. If they are not set, we fall back to
 * server/blockchain/deployedContract.json — the file scripts/deploy.js
 * writes after a local deployment — purely as a local-dev convenience so
 * a reviewer running `npx hardhat node` + `node scripts/deploy.js` doesn't
 * also have to hand-edit a .env file. No secret or private key is ever
 * read from this file or from the environment: this API only performs
 * read calls, so no signer/private key is needed at all.
 */
const fs = require("fs");
const path = require("path");
const { ethers } = require("ethers");

require("dotenv").config();

const ARTIFACT_PATH = path.join(__dirname, "PropertyRegistry.json");
const DEV_DEPLOYMENT_PATH = path.join(__dirname, "deployedContract.json");

function readJsonIfExists(filePath) {
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function resolveConfig() {
  const artifact = readJsonIfExists(ARTIFACT_PATH);
  if (!artifact) {
    throw new Error(
      'Contract artifact missing at server/blockchain/PropertyRegistry.json. Run "npm run blockchain:compile" first.'
    );
  }

  const devDeployment = readJsonIfExists(DEV_DEPLOYMENT_PATH);

  const rpcUrl = process.env.BLOCKCHAIN_RPC_URL || devDeployment?.rpcUrl || "http://127.0.0.1:8545";
  const contractAddress = process.env.BLOCKCHAIN_CONTRACT_ADDRESS || devDeployment?.address || null;

  return { rpcUrl, contractAddress, abi: artifact.abi };
}

/**
 * Builds a client object around a given config. Exported separately from
 * the default singleton below so tests can inject a fake/mock contract
 * without needing a real RPC connection.
 */
function createRegistryClient({ rpcUrl, contractAddress, abi, contractOverride } = {}) {
  if (!contractAddress) {
    throw new Error(
      "BLOCKCHAIN_CONTRACT_ADDRESS is not set and no local dev deployment was found. " +
        "Run the local chain + deploy script, or set the env var."
    );
  }

  const provider = new ethers.providers.JsonRpcProvider(rpcUrl);
  const contract = contractOverride || new ethers.Contract(contractAddress, abi, provider);

  return {
    rpcUrl,
    contractAddress,

    async getNetworkInfo() {
      const network = await provider.getNetwork();
      return { chainId: network.chainId, name: network.name };
    },

    async getPropertyCount() {
      const count = await contract.propertyCount();
      return count.toNumber();
    },

    async getProperty(id) {
      const [name, location, priceInWei, totalShares, availableShares, active] =
        await contract.getProperty(id);
      return {
        id,
        name,
        location,
        priceInWei: priceInWei.toString(),
        priceEth: ethers.utils.formatEther(priceInWei),
        totalShares: totalShares.toNumber(),
        availableShares: availableShares.toNumber(),
        active,
      };
    },

    async getAllProperties() {
      const count = await this.getPropertyCount();
      const ids = Array.from({ length: count }, (_, i) => i + 1);
      return Promise.all(ids.map((id) => this.getProperty(id)));
    },
  };
}

let singleton = null;
function getDefaultClient() {
  if (!singleton) {
    singleton = createRegistryClient(resolveConfig());
  }
  return singleton;
}

module.exports = { createRegistryClient, resolveConfig, getDefaultClient };
