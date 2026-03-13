// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Script} from "forge-std/Script.sol";
import {CandyBomb} from "../src/CandyBomb.sol";

contract Deploy is Script {
    function run() external {
        vm.startBroadcast();
        new CandyBomb();
        vm.stopBroadcast();
    }
}
