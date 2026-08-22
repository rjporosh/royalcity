const test = require("node:test");
const assert = require("node:assert/strict");
const { BigNumber } = require("ethers");

const { createRegistryClient } = require("../blockchain/blockchainService");
const blockchainController = require("../controllers/blockchainController");

// A fake ethers.Contract that mimics the two read functions our ABI exposes,
// so these tests run with no RPC connection and no running local chain.
function makeFakeContract() {
  const properties = {
    1: {
      name: "Test Villa",
      location: "Testville",
      priceInWei: BigNumber.from("1000000000000000000"), // 1 ETH
      totalShares: BigNumber.from(100),
      availableShares: BigNumber.from(60),
      active: true,
    },
  };

  return {
    async propertyCount() {
      return BigNumber.from(Object.keys(properties).length);
    },
    async getProperty(id) {
      const p = properties[id];
      if (!p) throw new Error("PropertyRegistry: property does not exist");
      return [p.name, p.location, p.priceInWei, p.totalShares, p.availableShares, p.active];
    },
  };
}

test("getProperty returns a formatted property for a valid id", async () => {
  const client = createRegistryClient({
    rpcUrl: "http://127.0.0.1:8545",
    contractAddress: "0x0000000000000000000000000000000000dEaD",
    contractOverride: makeFakeContract(),
  });

  const property = await client.getProperty(1);

  assert.equal(property.name, "Test Villa");
  assert.equal(property.priceEth, "1.0");
  assert.equal(property.totalShares, 100);
  assert.equal(property.availableShares, 60);
  assert.equal(property.active, true);
});

test("getProperty rejects an id that does not exist on-chain", async () => {
  const client = createRegistryClient({
    rpcUrl: "http://127.0.0.1:8545",
    contractAddress: "0x0000000000000000000000000000000000dEaD",
    contractOverride: makeFakeContract(),
  });

  await assert.rejects(() => client.getProperty(999), /does not exist/);
});

test("getAllProperties returns one entry per property on-chain", async () => {
  const client = createRegistryClient({
    rpcUrl: "http://127.0.0.1:8545",
    contractAddress: "0x0000000000000000000000000000000000dEaD",
    contractOverride: makeFakeContract(),
  });

  const properties = await client.getAllProperties();
  assert.equal(properties.length, 1);
  assert.equal(properties[0].id, 1);
});

test("createRegistryClient throws without a contract address", () => {
  assert.throws(
    () => createRegistryClient({ rpcUrl: "http://127.0.0.1:8545", abi: [] }),
    /BLOCKCHAIN_CONTRACT_ADDRESS/
  );
});

test("controller rejects a non-numeric id with 400 before touching the chain", async () => {
  const req = { params: { id: "not-a-number" } };
  let statusCode = null;
  let body = null;
  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(payload) {
      body = payload;
      return this;
    },
  };

  await blockchainController.getPropertyById(req, res);

  assert.equal(statusCode, 400);
  assert.equal(body.success, false);
});
