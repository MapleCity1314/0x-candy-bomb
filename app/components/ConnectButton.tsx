"use client";

import { ConnectButton as RainbowConnect } from "@rainbow-me/rainbowkit";
import { t } from "@/lib/i18n";

export function ConnectButton() {
  return (
    <RainbowConnect.Custom>
      {({ account, chain, openAccountModal, openChainModal, openConnectModal, mounted }) => {
        const connected = mounted && account && chain;

        return (
          <div
            {...(!mounted && {
              "aria-hidden": true,
              style: { opacity: 0, pointerEvents: "none" as const, userSelect: "none" as const },
            })}
          >
            {(() => {
              if (!connected) {
                return (
                  <button
                    onClick={openConnectModal}
                    className="pixel-border-neon pixel-btn bg-secondary px-4 py-3 text-[10px] text-neon font-pixel hover:bg-neon hover:text-background transition-colors"
                  >
                    {t.wallet.connect}
                  </button>
                );
              }

              if (chain.unsupported) {
                return (
                  <button
                    onClick={openChainModal}
                    className="pixel-border-red pixel-btn bg-secondary px-4 py-3 text-[10px] text-bomb-red font-pixel"
                  >
                    {t.wallet.wrongNetwork}
                  </button>
                );
              }

              return (
                <button
                  onClick={openAccountModal}
                  className="pixel-border pixel-btn bg-secondary px-4 py-3 text-[10px] text-foreground font-body"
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
