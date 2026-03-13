// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Test} from "forge-std/Test.sol";
import {CandyBomb} from "../src/CandyBomb.sol";

contract CandyBombTest is Test {
    CandyBomb bomb;

    function setUp() public {
        bomb = new CandyBomb();
    }

    function test_name() public view {
        assertEq(bomb.name(), "CandyBomb");
    }
}
