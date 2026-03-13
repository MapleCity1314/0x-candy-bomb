"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RainbowKitProvider, darkTheme } from "@rainbow-me/rainbowkit";
import { WagmiProvider } from "wagmi";
import { createWagmiConfig, type PublicEnvConfig } from "@/lib/wagmi";
import { useState, type ReactNode } from "react";

import "@rainbow-me/rainbowkit/styles.css";

interface ProvidersProps {
  children: ReactNode;
  publicEnv: PublicEnvConfig;
}

export function Providers({ children, publicEnv }: ProvidersProps) {
  const [queryClient] = useState(() => new QueryClient());
  const [config] = useState(() => createWagmiConfig(publicEnv));

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider
          theme={darkTheme({
            accentColor: "#00ff41",
            accentColorForeground: "#1a1a2e",
            borderRadius: "none",
            fontStack: "system",
          })}
        >
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
