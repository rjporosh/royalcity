// Minimal, non-exhaustive lookup so the UI can show a readable network name
// instead of a raw hex chainId. Falls back to the hex value for anything
// not listed.
const KNOWN_CHAINS = {
  "0x1": "Ethereum Mainnet",
  "0x5": "Goerli",
  "0xaa36a7": "Sepolia",
  "0x89": "Polygon",
  "0x13881": "Polygon Mumbai",
  "0x7a69": "Hardhat Local", // 31337 — the local chain used by this project's blockchain task
};

export function chainName(chainIdHex) {
  if (!chainIdHex) return null;
  return KNOWN_CHAINS[chainIdHex.toLowerCase()] || chainIdHex;
}
