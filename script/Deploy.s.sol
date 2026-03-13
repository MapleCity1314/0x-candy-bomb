// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import { Script, console } from "forge-std/Script.sol";
import { CandyBomb } from "../src/CandyBomb.sol";

contract Deploy is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("DEPLOYER_PRIVATE_KEY");

        vm.startBroadcast(deployerPrivateKey);

        CandyBomb bomb = new CandyBomb();
        console.log("CandyBomb deployed at:", address(bomb));

        // Fund the contract with initial balance for payouts
        (bool sent,) = address(bomb).call{ value: 0.01 ether }("");
        require(sent, "Funding failed");
        console.log("Contract funded with 0.01 ETH");

        vm.stopBroadcast();
    }
}
