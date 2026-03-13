import { http, createConfig } from "wagmi";
import { sepolia } from "wagmi/chains";

export function createWagmiConfig() {
  // Dynamic import connectors to avoid SSR issues with WalletConnect
  const { connectorsForWallets } = require("@rainbow-me/rainbowkit");
  const {
    metaMaskWallet,
    coinbaseWallet,
    walletConnectWallet,
  } = require("@rainbow-me/rainbowkit/wallets");

  const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_ID ?? "PLACEHOLDER";

  const connectors = connectorsForWallets(
    [
      {
        groupName: "Popular",
        wallets: [metaMaskWallet, coinbaseWallet, walletConnectWallet],
      },
    ],
    { appName: "CandyBomb", projectId },
  );

  return createConfig({
    connectors,
    chains: [sepolia],
    transports: {
      [sepolia.id]: http(
        process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL ??
          `https://eth-sepolia.g.alchemy.com/v2/demo`,
      ),
    },
    ssr: true,
  });
}
