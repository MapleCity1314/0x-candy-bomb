// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import { Test } from "forge-std/Test.sol";
import { CandyBomb } from "../src/CandyBomb.sol";

contract CandyBombTest is Test {
    CandyBomb bomb;
    address player = address(0xBEEF);

    function setUp() public {
        bomb = new CandyBomb();
        // Fund the contract so it can pay out winnings
        vm.deal(address(bomb), 100 ether);
        vm.deal(player, 10 ether);
    }

    // ── Basic Properties ────────────────────────────────────────────────────────

    function test_name() public view {
        assertEq(bomb.name(), "CandyBomb");
    }

    function test_constants() public view {
        assertEq(bomb.GRID_SIZE(), 9);
        assertEq(bomb.BOMB_COUNT(), 3);
        assertEq(bomb.MAX_PICKS(), 6);
    }

    function test_multiplierTable() public view {
        uint16[7] memory table = bomb.getMultiplierTable();
        assertEq(table[0], 100);
        assertEq(table[1], 125);
        assertEq(table[2], 160);
        assertEq(table[3], 210);
        assertEq(table[4], 300);
        assertEq(table[5], 500);
        assertEq(table[6], 900);
    }

    // ── Start Game ──────────────────────────────────────────────────────────────

    function test_startGame() public {
        vm.prank(player);
        bomb.startGame{ value: 0.1 ether }();

        (uint256 betAmount,, uint8 picksMade,, uint16 pickBitmap, bool active) = bomb.getGame(player);
        assertEq(betAmount, 0.1 ether);
        assertEq(picksMade, 0);
        assertEq(pickBitmap, 0);
        assertTrue(active);
    }

    function test_startGame_emitsEvent() public {
        vm.expectEmit(true, false, false, true);
        emit CandyBomb.GameStarted(player, 0.1 ether);

        vm.prank(player);
        bomb.startGame{ value: 0.1 ether }();
    }

    function test_startGame_revertNoBet() public {
        vm.prank(player);
        vm.expectRevert("Bet required");
        bomb.startGame();
    }

    function test_startGame_revertAlreadyActive() public {
        vm.prank(player);
        bomb.startGame{ value: 0.1 ether }();

        vm.prank(player);
        vm.expectRevert("Game already active");
        bomb.startGame{ value: 0.1 ether }();
    }

    // ── Pick Candy ──────────────────────────────────────────────────────────────

    function test_pickCandy_sameBlockReverts() public {
        vm.prank(player);
        bomb.startGame{ value: 0.1 ether }();

        // Same block — should revert
        vm.prank(player);
        vm.expectRevert("Wait for next block");
        bomb.pickCandy(0);
    }

    function test_pickCandy_invalidIndex() public {
        vm.prank(player);
        bomb.startGame{ value: 0.1 ether }();
        vm.roll(block.number + 1);

        vm.prank(player);
        vm.expectRevert("Invalid index");
        bomb.pickCandy(9);
    }

    function test_pickCandy_noActiveGame() public {
        vm.prank(player);
        vm.expectRevert("No active game");
        bomb.pickCandy(0);
    }

    function test_pickCandy_duplicatePick() public {
        vm.prank(player);
        bomb.startGame{ value: 0.1 ether }();
        vm.roll(block.number + 1);

        // Find a safe candy and pick it
        uint8 safeIndex = _findSafeCandy(player, 0);
        vm.prank(player);
        bomb.pickCandy(safeIndex);

        // Pick same candy again — should revert
        vm.prank(player);
        vm.expectRevert("Already picked");
        bomb.pickCandy(safeIndex);
    }

    // ── Game Lifecycle: Safe Picks → Cash Out ───────────────────────────────────

    function test_lifecycle_pickAndCashOut() public {
        vm.prank(player);
        bomb.startGame{ value: 0.1 ether }();
        vm.roll(block.number + 1);

        // Make one safe pick
        uint8 safeIndex = _findSafeCandy(player, 0);
        vm.prank(player);
        bomb.pickCandy(safeIndex);

        (, uint16 mult, uint8 picks,,, bool active) = bomb.getGame(player);
        assertEq(picks, 1);
        assertEq(mult, 125);
        assertTrue(active);

        // Cash out
        uint256 balBefore = player.balance;
        vm.prank(player);
        bomb.cashOut();

        (,,,,, bool activeAfter) = bomb.getGame(player);
        assertFalse(activeAfter);

        uint256 payout = 0.1 ether * 125 / 100;
        assertEq(player.balance - balBefore, payout);
    }

    function test_cashOut_revertNoGame() public {
        vm.prank(player);
        vm.expectRevert("No active game");
        bomb.cashOut();
    }

    function test_cashOut_revertNoPicks() public {
        vm.prank(player);
        bomb.startGame{ value: 0.1 ether }();

        vm.prank(player);
        vm.expectRevert("Pick at least once");
        bomb.cashOut();
    }

    // ── Bomb Hit ────────────────────────────────────────────────────────────────

    function test_bombHit_endsGame() public {
        vm.prank(player);
        bomb.startGame{ value: 0.1 ether }();
        vm.roll(block.number + 1);

        uint8 bombIndex = _findBombCandy(player);
        uint256 balBefore = player.balance;

        vm.prank(player);
        bomb.pickCandy(bombIndex);

        (,,,,, bool active) = bomb.getGame(player);
        assertFalse(active);
        // Player gets nothing back
        assertEq(player.balance, balBefore);
    }

    function test_bombHit_revealsBitmap() public {
        vm.prank(player);
        bomb.startGame{ value: 0.1 ether }();
        vm.roll(block.number + 1);

        // During active game, bombBitmap hidden
        (,,, uint16 hiddenBombs,,) = bomb.getGame(player);
        assertEq(hiddenBombs, 0);

        uint8 bombIndex = _findBombCandy(player);
        vm.prank(player);
        bomb.pickCandy(bombIndex);

        // After game ends, bombBitmap revealed
        (,,, uint16 revealedBombs,,) = bomb.getGame(player);
        assertTrue(revealedBombs > 0);
    }

    // ── Multiplier Progression ──────────────────────────────────────────────────

    function test_multiplierProgression() public {
        uint16[7] memory expected = bomb.getMultiplierTable();

        vm.prank(player);
        bomb.startGame{ value: 0.01 ether }();
        vm.roll(block.number + 1);

        uint16 pickBitmapSoFar = 0;
        for (uint8 i = 0; i < 6; i++) {
            uint8 safeIndex = _findSafeCandy(player, pickBitmapSoFar);
            pickBitmapSoFar |= uint16(1 << safeIndex);

            vm.prank(player);
            bomb.pickCandy(safeIndex);

            // After pick i, multiplier should be expected[i+1] (unless auto-cashed at pick 6)
            if (i < 5) {
                (, uint16 mult,,,,) = bomb.getGame(player);
                assertEq(mult, expected[i + 1]);
            }
        }

        // After 6 picks, game should be auto-cashed out
        (,,,,, bool active) = bomb.getGame(player);
        assertFalse(active);
    }

    // ── All Safe Picks → Auto Cash Out ──────────────────────────────────────────

    function test_autoCashOut_allSafe() public {
        uint256 betAmount = 0.01 ether;

        vm.prank(player);
        bomb.startGame{ value: betAmount }();
        vm.roll(block.number + 1);

        uint256 balBefore = player.balance;
        uint16 pickBitmapSoFar = 0;

        for (uint8 i = 0; i < 6; i++) {
            uint8 safeIndex = _findSafeCandy(player, pickBitmapSoFar);
            pickBitmapSoFar |= uint16(1 << safeIndex);
            vm.prank(player);
            bomb.pickCandy(safeIndex);
        }

        (,,,,, bool active) = bomb.getGame(player);
        assertFalse(active);

        // Should have received 9x bet
        uint256 expectedPayout = betAmount * 900 / 100;
        assertEq(player.balance - balBefore, expectedPayout);
    }

    // ── Receive Ether ───────────────────────────────────────────────────────────

    function test_receiveFunding() public {
        uint256 balBefore = address(bomb).balance;
        (bool sent,) = address(bomb).call{ value: 1 ether }("");
        assertTrue(sent);
        assertEq(address(bomb).balance, balBefore + 1 ether);
    }

    // ── Can Start New Game After Previous Ends ──────────────────────────────────

    function test_canStartNewGameAfterBomb() public {
        // First game — hit bomb
        vm.prank(player);
        bomb.startGame{ value: 0.1 ether }();
        vm.roll(block.number + 1);

        uint8 bombIndex = _findBombCandy(player);
        vm.prank(player);
        bomb.pickCandy(bombIndex);

        // Should be able to start new game
        vm.prank(player);
        bomb.startGame{ value: 0.1 ether }();
        (,,,,, bool active) = bomb.getGame(player);
        assertTrue(active);
    }

    // ── Fuzz: Bomb Bitmap Always Has Exactly 3 Bits ─────────────────────────────

    function testFuzz_bombBitmapHas3Bits(address fuzzyPlayer, uint256 blockNum) public {
        vm.assume(fuzzyPlayer != address(0));
        vm.assume(blockNum > 1 && blockNum < type(uint256).max - 2);

        vm.deal(fuzzyPlayer, 1 ether);
        vm.deal(address(bomb), 100 ether);

        vm.roll(blockNum);
        vm.prank(fuzzyPlayer);
        bomb.startGame{ value: 0.01 ether }();

        vm.roll(blockNum + 1);

        // Pick candy 0 to trigger bomb generation, then check bitmap
        vm.prank(fuzzyPlayer);
        bomb.pickCandy(0);

        // If game is no longer active, we hit a bomb — check revealed bitmap
        (,,, uint16 bombBitmap,, bool active) = bomb.getGame(fuzzyPlayer);

        if (!active) {
            assertEq(_popcount(bombBitmap), 3, "Bomb bitmap must have exactly 3 bits set");
            assertTrue(bombBitmap < (1 << 9), "Bomb bitmap must fit in 9 bits");
        }
        // If still active, candy 0 was safe — we need to end the game to see bitmap
        if (active) {
            uint8 bombIndex = _findBombFromDiscovery(fuzzyPlayer, 1);
            vm.prank(fuzzyPlayer);
            bomb.pickCandy(bombIndex);

            (,,, uint16 revealedBombs,,) = bomb.getGame(fuzzyPlayer);
            assertEq(_popcount(revealedBombs), 3, "Bomb bitmap must have exactly 3 bits set");
            assertTrue(revealedBombs < (1 << 9), "Bomb bitmap must fit in 9 bits");
        }
    }

    // ── Helpers ──────────────────────────────────────────────────────────────────

    function _findSafeCandy(address _player, uint16 _alreadyPicked) internal returns (uint8) {
        uint16 bombBitmap = _discoverBombs(_player, _alreadyPicked);
        for (uint8 i = 0; i < 9; i++) {
            if ((_alreadyPicked & uint16(1 << i)) != 0) continue;
            if ((bombBitmap & uint16(1 << i)) == 0) return i;
        }
        revert("No safe candy found");
    }

    function _findBombCandy(address _player) internal returns (uint8) {
        return _findBombFromDiscovery(_player, 0);
    }

    function _findBombFromDiscovery(address _player, uint16 _alreadyPicked) internal returns (uint8) {
        uint16 bombBitmap = _discoverBombs(_player, _alreadyPicked);
        for (uint8 i = 0; i < 9; i++) {
            if ((_alreadyPicked & uint16(1 << i)) != 0) continue;
            if ((bombBitmap & uint16(1 << i)) != 0) return i;
        }
        revert("No bomb found");
    }

    /// @dev Discover bomb bitmap by snapshotting state and trying picks
    function _discoverBombs(address _player, uint16 _alreadyPicked) internal returns (uint16) {
        uint256 snapshot = vm.snapshotState();

        for (uint8 i = 0; i < 9; i++) {
            if ((_alreadyPicked & uint16(1 << i)) != 0) continue;

            uint256 innerSnap = vm.snapshotState();
            vm.prank(_player);
            bomb.pickCandy(i);

            (,,,,, bool active) = bomb.getGame(_player);
            if (!active) {
                (,,, uint16 revealedBombs,,) = bomb.getGame(_player);
                vm.revertToState(snapshot);
                return revealedBombs;
            }
            vm.revertToState(innerSnap);
        }

        vm.revertToState(snapshot);
        return 0;
    }

    function _popcount(uint16 x) internal pure returns (uint8 count) {
        while (x > 0) {
            count += uint8(x & 1);
            x >>= 1;
        }
    }
}
