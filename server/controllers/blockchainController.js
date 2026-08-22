const { getDefaultClient } = require("../blockchain/blockchainService");

// GET /api/v1/blockchain/status
exports.getStatus = async (req, res) => {
  try {
    const client = getDefaultClient();
    const network = await client.getNetworkInfo();
    const propertyCount = await client.getPropertyCount();

    res.json({
      success: true,
      rpcUrl: client.rpcUrl,
      contractAddress: client.contractAddress,
      network,
      propertyCount,
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      message: "Unable to reach the configured blockchain network.",
      error: error.message,
    });
  }
};

// GET /api/v1/blockchain/properties
exports.getProperties = async (req, res) => {
  try {
    const client = getDefaultClient();
    const properties = await client.getAllProperties();
    res.json({ success: true, count: properties.length, properties });
  } catch (error) {
    res.status(503).json({
      success: false,
      message: "Unable to fetch properties from the smart contract.",
      error: error.message,
    });
  }
};

// GET /api/v1/blockchain/properties/:id
exports.getPropertyById = async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ success: false, message: "id must be a positive integer" });
  }

  try {
    const client = getDefaultClient();
    const property = await client.getProperty(id);
    res.json({ success: true, property });
  } catch (error) {
    if (/does not exist/i.test(error.message)) {
      return res.status(404).json({ success: false, message: "Property not found" });
    }
    res.status(503).json({
      success: false,
      message: "Unable to fetch property from the smart contract.",
      error: error.message,
    });
  }
};
