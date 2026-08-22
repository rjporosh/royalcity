const express = require("express");
const router = express.Router();

const {
  getStatus,
  getProperties,
  getPropertyById,
} = require("../controllers/blockchainController");

router.get("/blockchain/status", getStatus);
router.get("/blockchain/properties", getProperties);
router.get("/blockchain/properties/:id", getPropertyById);

module.exports = router;
