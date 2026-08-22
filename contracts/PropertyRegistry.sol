// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title PropertyRegistry
/// @notice Minimal on-chain registry of tokenized real-estate listings for the
///         RoyalCity blockchain-task demo. The contract owner can register
///         properties; anyone can read them back. This mirrors, at a very
///         small scale, the "smart contract integration" feature mentioned
///         in the RoyalCity README.
contract PropertyRegistry {
    struct Property {
        string name;
        string location;
        uint256 priceInWei;
        uint256 totalShares;
        uint256 availableShares;
        bool active;
    }

    address public owner;
    uint256 public propertyCount;

    mapping(uint256 => Property) private properties;

    event PropertyAdded(uint256 indexed id, string name, uint256 priceInWei);

    modifier onlyOwner() {
        require(msg.sender == owner, "PropertyRegistry: caller is not the owner");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /// @notice Registers a new property. Owner-only so the demo has a clear
    ///         write/read boundary, even though this task only requires reads.
    function addProperty(
        string calldata name,
        string calldata location,
        uint256 priceInWei,
        uint256 totalShares
    ) external onlyOwner returns (uint256 id) {
        require(bytes(name).length > 0, "PropertyRegistry: name required");
        require(totalShares > 0, "PropertyRegistry: totalShares must be > 0");

        propertyCount += 1;
        properties[propertyCount] = Property({
            name: name,
            location: location,
            priceInWei: priceInWei,
            totalShares: totalShares,
            availableShares: totalShares,
            active: true
        });

        emit PropertyAdded(propertyCount, name, priceInWei);
        return propertyCount;
    }

    /// @notice Reads a single property by id. This is the function the
    ///         backend API calls.
    function getProperty(uint256 id)
        external
        view
        returns (
            string memory name,
            string memory location,
            uint256 priceInWei,
            uint256 totalShares,
            uint256 availableShares,
            bool active
        )
    {
        require(id > 0 && id <= propertyCount, "PropertyRegistry: property does not exist");
        Property storage p = properties[id];
        return (p.name, p.location, p.priceInWei, p.totalShares, p.availableShares, p.active);
    }
}
