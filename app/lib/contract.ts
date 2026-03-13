export const CANDY_BOMB_ADDRESS = (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS ??
  "0x") as `0x${string}`;

export const CANDY_BOMB_ABI = [
  {
    type: "event",
    name: "BombHit",
    inputs: [
      { name: "player", type: "address", indexed: true },
      { name: "index", type: "uint8", indexed: false },
      { name: "bombBitmap", type: "uint16", indexed: false },
    ],
  },
  {
    type: "event",
    name: "CandyPicked",
    inputs: [
      { name: "player", type: "address", indexed: true },
      { name: "index", type: "uint8", indexed: false },
      { name: "picksMade", type: "uint8", indexed: false },
      { name: "multiplier", type: "uint16", indexed: false },
    ],
  },
  {
    type: "event",
    name: "CashedOut",
    inputs: [
      { name: "player", type: "address", indexed: true },
      { name: "payout", type: "uint256", indexed: false },
      { name: "multiplier", type: "uint16", indexed: false },
    ],
  },
  {
    type: "event",
    name: "GameStarted",
    inputs: [
      { name: "player", type: "address", indexed: true },
      { name: "betAmount", type: "uint256", indexed: false },
    ],
  },
  {
    type: "function",
    name: "BOMB_COUNT",
    inputs: [],
    outputs: [{ type: "uint8" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "GRID_SIZE",
    inputs: [],
    outputs: [{ type: "uint8" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "MAX_PICKS",
    inputs: [],
    outputs: [{ type: "uint8" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "cashOut",
    inputs: [],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "getGame",
    inputs: [{ name: "player", type: "address" }],
    outputs: [
      { name: "betAmount", type: "uint256" },
      { name: "multiplier", type: "uint16" },
      { name: "picksMade", type: "uint8" },
      { name: "bombBitmap", type: "uint16" },
      { name: "pickBitmap", type: "uint16" },
      { name: "active", type: "bool" },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getMultiplierTable",
    inputs: [],
    outputs: [{ type: "uint16[7]" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "name",
    inputs: [],
    outputs: [{ type: "string" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "pickCandy",
    inputs: [{ name: "index", type: "uint8" }],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "startGame",
    inputs: [],
    outputs: [],
    stateMutability: "payable",
  },
  {
    type: "receive",
    stateMutability: "payable",
  },
] as const;
