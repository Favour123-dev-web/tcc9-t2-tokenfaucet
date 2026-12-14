
 // SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract TokenFaucet is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    IERC20 public immutable token;

    uint256 public dripAmount;
    uint256 public cooldown;

    mapping(address => uint256) public lastClaimTime;

    event TokensClaimed(address indexed user, uint256 amount);
    event FaucetFunded(address indexed funder, uint256 amount);
    event DripAmountUpdated(uint256 newAmount);
    event CooldownUpdated(uint256 newCooldown);
    event TokensWithdrawn(address indexed owner, uint256 amount);

    constructor(
        address _tokenAddress,
        uint256 _dripAmount,
        uint256 _cooldown
    ) Ownable(msg.sender) {
        require(_tokenAddress != address(0), "Invalid token address");

        token = IERC20(_tokenAddress);
        dripAmount = _dripAmount;
        cooldown = _cooldown;
    }

    function claim() external nonReentrant {
        require(
            block.timestamp >= lastClaimTime[msg.sender] + cooldown,
            "Cooldown active"
        );

        require(
            token.balanceOf(address(this)) >= dripAmount,
            "Faucet empty"
        );

        lastClaimTime[msg.sender] = block.timestamp;

        token.safeTransfer(msg.sender, dripAmount);

        emit TokensClaimed(msg.sender, dripAmount);
    }

    function fundFaucet(uint256 amount) external nonReentrant {
        require(amount > 0, "Amount must be greater than zero");

        token.safeTransferFrom(msg.sender, address(this), amount);

        emit FaucetFunded(msg.sender, amount);
    }

    function setDripAmount(uint256 _newDripAmount) external onlyOwner {
        require(_newDripAmount > 0, "Amount must be greater than zero");

        dripAmount = _newDripAmount;

        emit DripAmountUpdated(_newDripAmount);
    }

    function setCooldown(uint256 _newCooldown) external onlyOwner {
        cooldown = _newCooldown;

        emit CooldownUpdated(_newCooldown);
    }

    function withdraw(uint256 amount) external onlyOwner nonReentrant {
        require(amount > 0, "Amount must be greater than zero");

        token.safeTransfer(owner(), amount);

        emit TokensWithdrawn(owner(), amount);
    }

    function faucetBalance() external view returns (uint256) {
        return token.balanceOf(address(this));
    }

    function canClaim(address user) external view returns (bool) {
        return block.timestamp >= lastClaimTime[user] + cooldown
            && token.balanceOf(address(this)) >= dripAmount;
    }

    function timeUntilNextClaim(address user) external view returns (uint256) {
        uint256 nextClaimTime = lastClaimTime[user] + cooldown;

        if (block.timestamp >= nextClaimTime) {
            return 0;
        }

        return nextClaimTime - block.timestamp;
    }
}
