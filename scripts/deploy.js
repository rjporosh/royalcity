/**
 * Deploys PropertyRegistry to a locally running Hardhat node and seeds it
 * with a few sample properties so the API has something to read.
 *
 * Usage:
 *   1) In one terminal: npx hardhat node
 *   2) In another:      node scripts/deploy.js
 *
 * No private key is ever hardcoded or read from the environment: Hardhat
 * Network exposes its built-in test accounts as *unlocked* JSON-RPC
 * accounts, so ethers' `provider.getSigner(0)` can sign without needing a
 * private key at all. This is safe only because Hardhat Network is a local,
 * throwaway test chain with well-known, public test funds.
 */
const fs = require("fs");
const path = require("path");
const { ethers } = require("ethers");

const RPC_URL = process.env.BLOCKCHAIN_RPC_URL || "http://127.0.0.1:8545";
const ARTIFACT_PATH = path.resolve(__dirname, "../server/blockchain/PropertyRegistry.json");
const DEPLOYMENT_PATH = path.resolve(__dirname, "../server/blockchain/deployedContract.json");

const SAMPLE_PROPERTIES = [
  { name: "Harborview Residences", location: "Miami, FL", priceEth: "2.5", totalShares: 1000 },
  { name: "Maple Street Duplex", location: "Austin, TX", priceEth: "0.85", totalShares: 500 },
  { name: "Skyline Loft 12B", location: "Seattle, WA", priceEth: "1.2", totalShares: 750 },
];

async function main() {
  if (!fs.existsSync(ARTIFACT_PATH)) {
    throw new Error(`Contract artifact not found at ${ARTIFACT_PATH}. Run "npm run blockchain:compile" first.`);
  }
  const { abi, bytecode } = JSON.parse(fs.readFileSync(ARTIFACT_PATH, "utf8"));

  const provider = new ethers.providers.JsonRpcProvider(RPC_URL);
  const network = await provider.getNetwork();
  const signer = provider.getSigner(0);
  const deployerAddress = await signer.getAddress();

  console.log(`Deploying to ${RPC_URL} (chainId ${network.chainId}) from ${deployerAddress}...`);

  const factory = new ethers.ContractFactory(abi, bytecode, signer);
  const contract = await factory.deploy();
  await contract.deployed();

  console.log(`PropertyRegistry deployed at: ${contract.address}`);

  for (const p of SAMPLE_PROPERTIES) {
    const tx = await contract.addProperty(
      p.name,
      p.location,
      ethers.utils.parseEther(p.priceEth),
      p.totalShares
    );
    await tx.wait();
    console.log(`  seeded: ${p.name}`);
  }

  const deployment = {
    address: contract.address,
    network: network.name === "unknown" ? "hardhat-local" : network.name,
    chainId: network.chainId,
    rpcUrl: RPC_URL,
    deployedAt: new Date().toISOString(),
  };
  fs.writeFileSync(DEPLOYMENT_PATH, JSON.stringify(deployment, null, 2));
  console.log(`Deployment info written to ${path.relative(process.cwd(), DEPLOYMENT_PATH)}`);
  console.log(
    "\nSet these in your .env (or leave unset to use the values above as dev fallback):\n" +
      `  BLOCKCHAIN_RPC_URL=${RPC_URL}\n` +
      `  BLOCKCHAIN_CONTRACT_ADDRESS=${contract.address}\n`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
