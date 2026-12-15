// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script} from "forge-std/Script.sol";
import {EduToken} from "../contracts/EduToken.sol";
import {TokenFaucet} from "../contracts/TokenFaucet.sol";

contract Deploy is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");

        vm.startBroadcast(deployerPrivateKey);

        // Deploy EduToken
        EduToken token = new EduToken();

        // Deploy TokenFaucet with 10 EDU drip and 24-hour cooldown
        TokenFaucet faucet = new TokenFaucet(
            address(token),
            10 ether,
            1 days
        );

        // Fund the faucet with 1,000 EDU
        token.approve(address(faucet), 1000 ether);
        faucet.fundFaucet(1000 ether);

        vm.stopBroadcast();
    }
}
