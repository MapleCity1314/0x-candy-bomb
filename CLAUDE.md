# Candy Bomb

Web3 candy-picking game — Solidity + Next.js monorepo on Sepolia testnet.

## Project Structure

```
candy-bomb/
├── src/              # Solidity contracts
├── test/             # Forge tests (*.t.sol)
├── script/           # Deploy scripts (*.s.sol)
├── lib/              # Foundry dependencies (forge-std)
├── app/              # Next.js frontend (pnpm workspace)
│   ├── app/          # App Router pages & routes
│   ├── public/       # Static assets
│   └── package.json
├── foundry.toml      # Foundry config (solc 0.8.28, optimizer 200 runs)
├── package.json      # Workspace root
└── pnpm-workspace.yaml
```

## Commands

### Solidity (Foundry)
- `forge build` — compile contracts
- `forge test -vvv` — run tests verbose
- `forge fmt` — format Solidity code
- `forge script script/Deploy.s.sol --rpc-url sepolia --broadcast --verify` — deploy

### Frontend (Next.js)
- `pnpm dev` — start dev server
- `pnpm build` — production build
- `pnpm lint` — run ESLint

## Tech Stack

- **Solidity**: 0.8.28, Foundry / forge-std
- **Frontend**: Next.js 16, React 19, Tailwind CSS v4, TypeScript strict
- **Web3**: wagmi v2, RainbowKit, viem (NOT ethers.js)
- **AI**: Vercel AI SDK, Claude claude-sonnet-4-5 for in-game commentary
- **Package Manager**: pnpm 10 (workspaces)
- **Network**: Sepolia testnet

## Key Conventions

### General
- All contract interactions through custom hooks in `/hooks` — never call wagmi directly from components
- All AI calls through `/app/api` routes — never expose `ANTHROPIC_API_KEY` to client
- Push `'use client'` as far down the component tree as possible — page.tsx stays server by default
- No `any` in TypeScript — use viem's generated types for contract ABIs

### Contract
- Game constants: 9 candies total, 3 bombs
- Multiplier stored as integer × 100 to avoid floating point (1.5x = 150)
- Always emit events for every state change — frontend listens via wagmi `useWatchContractEvent`
- Import ABI from `/lib/contract.ts` — regenerate with `forge inspect CandyBomb abi` after contract changes
- Use `useWaitForTransactionReceipt` to block UI until tx confirmed — never optimistic update on game state

### Solidity Style
- Follow `forge fmt` style (120 line length, 4-space tabs)
- Tests named `*.t.sol`, scripts named `*.s.sol`

### TypeScript Style
- Strict mode, `@/*` path alias within app/

## Git Conventions

### Commit Format
```
<type>(<scope>): <subject>
```
- **Types**: feat, fix, chore, test, docs, refactor, style
- **Scopes**: contract, frontend, ai, web3, deploy

### Branch Strategy
- `main` — production-ready only
- `dev` — integration branch
- `feat/*`, `fix/*`, `chore/*` — work branches

## Environment Variables

```
ANTHROPIC_API_KEY=
NEXT_PUBLIC_WALLETCONNECT_ID=
NEXT_PUBLIC_CONTRACT_ADDRESS=
SEPOLIA_RPC_URL=
ETHERSCAN_API_KEY=
```

## Known Limitations (Educational Intent)

1. **blockhash randomness** — can be manipulated by miners. Production should use Chainlink VRF
2. **No house edge enforcement** — contract balance manually funded
3. **Single active game per address** — no concurrent sessions
