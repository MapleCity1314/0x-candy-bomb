// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract CandyBomb {
    string public name = "CandyBomb";

    uint8 public constant GRID_SIZE = 9;
    uint8 public constant BOMB_COUNT = 3;
    uint8 public constant MAX_PICKS = GRID_SIZE - BOMB_COUNT; // 6

    struct Game {
        uint256 betAmount;
        uint16 multiplier; // ×100 (e.g. 150 = 1.5x)
        uint256 blockNumber;
        uint8 picksMade;
        uint16 bombBitmap; // bit i = 1 means candy i is a bomb (9 bits needed)
        uint16 pickBitmap; // bit i = 1 means candy i was picked (9 bits needed)
        bool active;
    }

    mapping(address => Game) private games;

    // Multiplier table: index = number of safe picks made, value = multiplier ×100
    uint16[7] public multiplierTable = [100, 125, 160, 210, 300, 500, 900];

    // ── Events ──────────────────────────────────────────────────────────────────

    event GameStarted(address indexed player, uint256 betAmount);
    event CandyPicked(address indexed player, uint8 index, uint8 picksMade, uint16 multiplier);
    event BombHit(address indexed player, uint8 index, uint16 bombBitmap);
    event CashedOut(address indexed player, uint256 payout, uint16 multiplier);

    // ── Core Logic ──────────────────────────────────────────────────────────────

    function startGame() external payable {
        require(msg.value > 0, "Bet required");
        require(!games[msg.sender].active, "Game already active");

        games[msg.sender] = Game({
            betAmount: msg.value,
            multiplier: 100,
            blockNumber: block.number,
            picksMade: 0,
            bombBitmap: 0,
            pickBitmap: 0,
            active: true
        });

        emit GameStarted(msg.sender, msg.value);
    }

    function pickCandy(uint8 index) external {
        Game storage game = games[msg.sender];
        require(game.active, "No active game");
        require(index < GRID_SIZE, "Invalid index");
        require((game.pickBitmap & uint16(1 << index)) == 0, "Already picked");

        // Generate bombs on first pick using blockhash of the start block
        if (game.picksMade == 0) {
            require(block.number > game.blockNumber, "Wait for next block");
            bytes32 hash = blockhash(game.blockNumber);
            require(hash != 0, "Block hash expired, start new game");
            game.bombBitmap = _generateBombs(hash, msg.sender);
        }

        // Mark this candy as picked
        game.pickBitmap |= uint16(1 << index);

        // Check if bomb
        if ((game.bombBitmap & uint16(1 << index)) != 0) {
            // Bomb hit — game over, player loses bet
            game.active = false;
            emit BombHit(msg.sender, index, game.bombBitmap);
            return;
        }

        // Safe pick
        game.picksMade++;
        game.multiplier = multiplierTable[game.picksMade];
        emit CandyPicked(msg.sender, index, game.picksMade, game.multiplier);

        // If all safe candies picked, auto cash out
        if (game.picksMade == MAX_PICKS) {
            _cashOut(msg.sender);
        }
    }

    function cashOut() external {
        Game storage game = games[msg.sender];
        require(game.active, "No active game");
        require(game.picksMade > 0, "Pick at least once");
        _cashOut(msg.sender);
    }

    function _cashOut(address player) internal {
        Game storage game = games[player];
        uint256 payout = game.betAmount * game.multiplier / 100;
        uint16 finalMultiplier = game.multiplier;
        game.active = false;

        emit CashedOut(player, payout, finalMultiplier);

        (bool sent,) = player.call{ value: payout }("");
        require(sent, "Payout failed");
    }

    // ── Views ───────────────────────────────────────────────────────────────────

    function getGame(address player)
        external
        view
        returns (
            uint256 betAmount,
            uint16 multiplier,
            uint8 picksMade,
            uint16 bombBitmap,
            uint16 pickBitmap,
            bool active
        )
    {
        Game storage game = games[player];
        return (
            game.betAmount,
            game.multiplier,
            game.picksMade,
            game.active ? 0 : game.bombBitmap, // hide bombs during active game
            game.pickBitmap,
            game.active
        );
    }

    function getMultiplierTable() external view returns (uint16[7] memory) {
        return multiplierTable;
    }

    // ── Internal ────────────────────────────────────────────────────────────────

    /// @dev Fisher-Yates partial shuffle to pick 3 unique bomb positions from 0..8
    function _generateBombs(bytes32 hash, address player) internal pure returns (uint16 bitmap) {
        uint8[9] memory indices = [0, 1, 2, 3, 4, 5, 6, 7, 8];
        uint256 seed = uint256(keccak256(abi.encodePacked(hash, player)));

        for (uint8 i = 0; i < BOMB_COUNT; i++) {
            uint8 remaining = GRID_SIZE - i;
            uint8 j = uint8(seed % remaining);
            seed = uint256(keccak256(abi.encodePacked(seed)));

            bitmap |= uint16(1 << indices[j]);

            // Swap picked element with last unprocessed element
            indices[j] = indices[remaining - 1];
        }
    }

    // ── Funding ─────────────────────────────────────────────────────────────────

    receive() external payable { }
}
