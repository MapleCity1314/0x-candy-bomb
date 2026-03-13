"use client";

import { ConnectButton as RainbowConnect } from "@rainbow-me/rainbowkit";

export function ConnectButton() {
  return (
    <RainbowConnect.Custom>
      {({ account, chain, openAccountModal, openChainModal, openConnectModal, mounted }) => {
        const connected = mounted && account && chain;

        return (
          <div
            {...(!mounted && {
              "aria-hidden": true,
              style: { opacity: 0, pointerEvents: "none", userSelect: "none" },
            })}
          >
            {(() => {
              if (!connected) {
                return (
                  <button
                    onClick={openConnectModal}
                    className="pixel-border-neon pixel-btn bg-secondary px-4 py-3 text-[10px] text-neon hover:bg-neon hover:text-background transition-colors"
                  >
                    CONNECT WALLET
                  </button>
                );
              }

              if (chain.unsupported) {
                return (
                  <button
                    onClick={openChainModal}
                    className="pixel-border-red pixel-btn bg-secondary px-4 py-3 text-[10px] text-bomb-red"
                  >
                    WRONG NETWORK
                  </button>
                );
              }

              return (
                <button
                  onClick={openAccountModal}
                  className="pixel-border pixel-btn bg-secondary px-4 py-3 text-[10px] text-foreground"
                >
                  {account.displayName}
                  {account.displayBalance ? ` | ${account.displayBalance}` : ""}
                </button>
              );
            })()}
          </div>
        );
      }}
    </RainbowConnect.Custom>
  );
}
