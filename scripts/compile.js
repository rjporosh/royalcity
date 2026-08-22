/**
 * Compiles contracts/PropertyRegistry.sol using the `solc` npm package.
 *
 * We deliberately do NOT use `hardhat compile` here: Hardhat's default
 * compiler manager downloads the native solc binary from
 * binaries.soliditylang.org at compile time, which may not be reachable in
 * locked-down/offline environments. The `solc` npm package instead ships its
 * wasm compiler inside the npm tarball itself, so compilation works with no
 * extra network access beyond the original `npm install`.
 *
 * Output: server/blockchain/PropertyRegistry.json — { abi, bytecode }
 * This is the single artifact both scripts/deploy.js and the backend read.
 */
const fs = require("fs");
const path = require("path");
const solc = require("solc");

const CONTRACT_PATH = path.resolve(__dirname, "../contracts/PropertyRegistry.sol");
const OUTPUT_PATH = path.resolve(__dirname, "../server/blockchain/PropertyRegistry.json");

function compile() {
  const source = fs.readFileSync(CONTRACT_PATH, "utf8");

  const input = {
    language: "Solidity",
    sources: {
      "PropertyRegistry.sol": { content: source },
    },
    settings: {
      outputSelection: {
        "*": {
          "*": ["abi", "evm.bytecode.object"],
        },
      },
    },
  };

  const output = JSON.parse(solc.compile(JSON.stringify(input)));

  if (output.errors) {
    const fatal = output.errors.filter((e) => e.severity === "error");
    output.errors.forEach((e) => console.error(e.formattedMessage));
    if (fatal.length > 0) {
      throw new Error("Solidity compilation failed. See errors above.");
    }
  }

  const contract = output.contracts["PropertyRegistry.sol"]["PropertyRegistry"];

  const artifact = {
    contractName: "PropertyRegistry",
    abi: contract.abi,
    bytecode: "0x" + contract.evm.bytecode.object,
  };

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(artifact, null, 2));

  console.log(`Compiled PropertyRegistry -> ${path.relative(process.cwd(), OUTPUT_PATH)}`);
}

compile();
