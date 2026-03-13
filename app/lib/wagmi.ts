import { http, createConfig } from "wagmi";
import { sepolia } from "wagmi/chains";

export interface PublicEnvConfig {
  contractAddress: string;
  rpcUrl: string;
  walletConnectProjectId: string;
}

export function createWagmiConfig(env: PublicEnvConfig) {
  const { connectorsForWallets } = require("@rainbow-me/rainbowkit");
  const {
    metaMaskWallet,
    coinbaseWallet,
    walletConnectWallet,
  } = require("@rainbow-me/rainbowkit/wallets");

  const projectId = env.walletConnectProjectId;

  // WalletConnect 需要 projectId，没有则只用 MetaMask + Coinbase
  const wallets = projectId
    ? [metaMaskWallet, coinbaseWallet, walletConnectWallet]
    : [metaMaskWallet, coinbaseWallet];

  const connectors = connectorsForWallets(
    [{ groupName: "Popular", wallets }],
    { appName: "CandyBomb", projectId: projectId || "optional" },
  );

  const rpcUrl = env.rpcUrl;

  if (!rpcUrl && typeof window !== "undefined") {
    console.warn(
      "[CandyBomb] NEXT_PUBLIC_SEPOLIA_RPC_URL 未设置，使用公共 RPC 可能遇到限流。" +
        "请在 .env 中配置 Alchemy / Infura RPC URL。",
    );
  }

  return createConfig({
    connectors,
    chains: [sepolia],
    transports: {
      [sepolia.id]: http(rpcUrl || undefined),
    },
    ssr: true,
  });
}
