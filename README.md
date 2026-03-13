# CandyBomb 🍬💣

A Web3 candy-picking game on Sepolia testnet. Players pick candies one by one — each safe pick doubles the reward multiplier, hitting a bomb clears everything. Built to demonstrate on-chain randomness, smart contract game logic, and modern Web3 frontend patterns.

---

## Project Structure

```
candy-bomb/
├── src/                        # Solidity contracts
│   └── CandyBomb.sol
├── test/                       # Foundry tests (Solidity)
│   └── CandyBomb.t.sol
├── script/                     # Deployment scripts
│   └── Deploy.s.sol
├── foundry.toml
├── app/                        # Next.js App Router
│   ├── app/                    # Pages & routes
│   ├── public/                 # Static assets
│   └── package.json
└── CLAUDE.md
```

---

## Tech Stack

### Frontend
- **Next.js 16** — App Router, TypeScript strict mode
- **Tailwind CSS v4** — utility-first styling
- **shadcn/ui** — component primitives

### Web3
- **wagmi v2** — React hooks for contract interaction
- **RainbowKit** — wallet connection UI
- **viem** — low-level Ethereum primitives (NOT ethers.js)

### AI
- **Vercel AI SDK** — streaming text (NOT raw fetch)
- **Claude claude-sonnet-4-5** — in-game commentary and UI theming

### Smart Contract
- **Solidity ^0.8.28**
- **Foundry** — build, test, deploy (NOT Hardhat)
- **Sepolia testnet**
- **blockhash-based randomness** — intentionally simple; miner manipulation risk is documented as an educational point

---

## Getting Started

### Prerequisites

- [Foundry](https://getfoundry.sh/) — `curl -L https://foundry.paradigm.xyz | bash && foundryup`
- [pnpm](https://pnpm.io/) — `npm install -g pnpm`
- [Node.js](https://nodejs.org/) >= 18

### Install

```bash
# Clone
git clone https://github.com/MapleCity1314/0x-candy-bomb.git
cd 0x-candy-bomb

# Install frontend dependencies
pnpm install

# Install Foundry dependencies (forge-std is already in lib/)
forge install
```

### Environment Variables

```bash
cp .env.example .env.local
```

```bash
# .env.local
ANTHROPIC_API_KEY=
NEXT_PUBLIC_WALLETCONNECT_ID=
NEXT_PUBLIC_CONTRACT_ADDRESS=
SEPOLIA_RPC_URL=
ETHERSCAN_API_KEY=
```

### Development

```bash
# Start Next.js dev server
pnpm dev

# Compile contracts
forge build

# Run contract tests
forge test -vvv

# Format Solidity
forge fmt
```

### Deploy Contract

```bash
forge script script/Deploy.s.sol \
  --rpc-url sepolia \
  --broadcast \
  --verify
```

### Interact via CLI

```bash
cast call $CONTRACT "getGame(address)" $WALLET_ADDRESS --rpc-url sepolia
```

---

## Game Rules

| Parameter | Value |
|-----------|-------|
| Total candies | 9 |
| Hidden bombs | 3 |
| Safe picks to win | 6 |
| Multiplier growth | Doubles per safe pick |

- Each safe pick increases the reward multiplier
- Hitting a bomb clears the accumulated reward
- Players can cash out at any time before hitting a bomb
- Multiplier stored as integer × 100 to avoid floating point (e.g. 1.5x = 150)

---

## Git Conventions

### Branch Strategy

```
main          # production-ready only
dev           # integration branch
feat/*        # new features
fix/*         # bug fixes
chore/*       # config, deps, tooling
```

### Commit Format

Follows [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <subject>
```

**Types:** `feat` | `fix` | `chore` | `test` | `docs` | `refactor` | `style`

**Scopes:** `contract` | `frontend` | `ai` | `web3` | `deploy`

**Examples:**

```bash
feat(contract): add cashOut function with multiplier payout
feat(web3): integrate RainbowKit wallet connection
fix(contract): prevent pickCandy call after game ends
test(contract): add fuzz test for bomb distribution
chore(deploy): add Sepolia RPC to foundry.toml
```

---

## Known Limitations (Educational Intent)

> These are intentional design decisions for the educational scope of this project.

1. **blockhash randomness** — `blockhash(block.number - 1)` can be manipulated by miners/validators. Production games should use Chainlink VRF.
2. **No house edge enforcement** — contract balance must be manually funded. Real casino contracts need liquidity management.
3. **Single active game per address** — no concurrent sessions.

---

## License

MIT
