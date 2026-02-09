// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title SupplyChainTracker
/// @notice Single-contract MVP for supply-chain provenance + soft anomaly flags.
contract SupplyChainTracker {
    enum Role {
        NONE,
        MANUFACTURER,
        DISTRIBUTOR,
        RETAILER
    }

    enum HandlerRole {
        MANUFACTURER,
        DISTRIBUTOR,
        RETAILER
    }

    enum AnomalySeverity {
        LOW,
        MEDIUM,
        HIGH
    }

    struct Batch {
        string batchId;
        string productName;
        string manufacturer;
        uint256 manufactureTimestamp;
        string originLocation;
        bool isActive;
        address currentOwner;
        bool exists;
    }

    struct Transfer {
        string batchId;
        address from;
        address to;
        uint256 timestamp;
        string location;
        HandlerRole handlerRole;
    }

    struct EnvironmentalData {
        string batchId;
        int256 temperature;
        int256 humidity;
        uint256 timestamp;
    }

    address public owner;

    mapping(address => Role) public roles;
    mapping(string => Batch) private batches;
    mapping(string => Transfer[]) private batchTransfers;
    mapping(string => EnvironmentalData[]) private batchEnvLogs;
    mapping(string => uint256) public lastTransferTimestamp;

    event RoleAssigned(address indexed account, Role role);

    event BatchCreated(
        string indexed batchId,
        string productName,
        address indexed manufacturerWallet,
        uint256 manufactureTimestamp,
        string originLocation
    );

    event OwnershipTransferred(
        string indexed batchId,
        address indexed from,
        address indexed to,
        uint256 timestamp,
        string location,
        HandlerRole handlerRole
    );

    event EnvironmentalLogged(
        string indexed batchId,
        int256 temperature,
        int256 humidity,
        uint256 timestamp
    );

    event AnomalyFlagged(
        string indexed batchId,
        AnomalySeverity severity,
        string code,
        string description,
        uint256 timestamp
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Not contract owner");
        _;
    }

    modifier onlyRole(Role r) {
        require(roles[msg.sender] == r, "Invalid role");
        _;
    }

    modifier batchExists(string memory batchId) {
        require(batches[batchId].exists, "Batch does not exist");
        _;
    }

    constructor() {
        owner = msg.sender;
        roles[msg.sender] = Role.MANUFACTURER; // demo convenience
        emit RoleAssigned(msg.sender, Role.MANUFACTURER);
    }

    function setRole(address account, Role role) external onlyOwner {
        roles[account] = role;
        emit RoleAssigned(account, role);
    }

    function createBatch(
        string calldata batchId,
        string calldata productName,
        string calldata manufacturer,
        uint256 manufactureTimestamp,
        string calldata originLocation
    ) external onlyRole(Role.MANUFACTURER) {
        require(!batches[batchId].exists, "Batch ID already exists");
        require(manufactureTimestamp > 0, "Invalid timestamp");

        batches[batchId] = Batch({
            batchId: batchId,
            productName: productName,
            manufacturer: manufacturer,
            manufactureTimestamp: manufactureTimestamp,
            originLocation: originLocation,
            isActive: true,
            currentOwner: msg.sender,
            exists: true
        });

        lastTransferTimestamp[batchId] = manufactureTimestamp;

        emit BatchCreated(
            batchId,
            productName,
            msg.sender,
            manufactureTimestamp,
            originLocation
        );
    }

    function transferOwnership(
        string calldata batchId,
        address to,
        uint256 timestamp,
        string calldata location,
        HandlerRole handlerRole
    ) external batchExists(batchId) {
        Batch storage b = batches[batchId];
        require(b.isActive, "Batch not active");
        require(msg.sender == b.currentOwner, "Sender not current owner");
        require(to != address(0), "Invalid recipient");
        require(timestamp > lastTransferTimestamp[batchId], "Timestamp not increasing");

        Role senderRole = roles[msg.sender];
        require(
            (handlerRole == HandlerRole.MANUFACTURER && senderRole == Role.MANUFACTURER) ||
                (handlerRole == HandlerRole.DISTRIBUTOR && senderRole == Role.DISTRIBUTOR) ||
                (handlerRole == HandlerRole.RETAILER && senderRole == Role.RETAILER),
            "Handler role mismatch"
        );

        batchTransfers[batchId].push(
            Transfer({
                batchId: batchId,
                from: msg.sender,
                to: to,
                timestamp: timestamp,
                location: location,
                handlerRole: handlerRole
            })
        );

        lastTransferTimestamp[batchId] = timestamp;
        b.currentOwner = to;

        emit OwnershipTransferred(batchId, msg.sender, to, timestamp, location, handlerRole);
    }

    function logEnvironmentalData(
        string calldata batchId,
        int256 temperature,
        int256 humidity,
        uint256 timestamp
    ) external batchExists(batchId) {
        require(timestamp >= lastTransferTimestamp[batchId], "Env timestamp too old");

        batchEnvLogs[batchId].push(
            EnvironmentalData({
                batchId: batchId,
                temperature: temperature,
                humidity: humidity,
                timestamp: timestamp
            })
        );

        emit EnvironmentalLogged(batchId, temperature, humidity, timestamp);
    }

    /// @dev Backend/auditor soft-flag (MVP: owner only).
    function flagAnomaly(
        string calldata batchId,
        AnomalySeverity severity,
        string calldata code,
        string calldata description
    ) external onlyOwner batchExists(batchId) {
        emit AnomalyFlagged(batchId, severity, code, description, block.timestamp);
    }

    function getBatch(string calldata batchId) external view returns (Batch memory) {
        return batches[batchId];
    }

    function getTransfers(string calldata batchId) external view returns (Transfer[] memory) {
        return batchTransfers[batchId];
    }

    function getEnvironmentalLogs(string calldata batchId)
        external
        view
        returns (EnvironmentalData[] memory)
    {
        return batchEnvLogs[batchId];
    }
}

