import type { Metadata } from "next";
import { Press_Start_2P, Geist_Mono, Inter } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

const pixelFont = Press_Start_2P({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-pixel",
});

const bodyFont = Inter({
  subsets: ["latin"],
  variable: "--font-body",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "糖果炸弹 | CandyBomb",
  description:
    "选糖果、躲炸弹、翻倍你的 ETH。像素风 Web3 游戏 — Sepolia 测试网。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const publicEnv = {
    contractAddress: process.env.NEXT_PUBLIC_CONTRACT_ADDRESS ?? "",
    rpcUrl: process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL ?? "",
    walletConnectProjectId: process.env.NEXT_PUBLIC_WALLETCONNECT_ID ?? "",
  };

  return (
    <html lang="zh-CN" className="dark" suppressHydrationWarning>
      <body
        className={`${pixelFont.variable} ${bodyFont.variable} ${geistMono.variable} font-body`}
      >
        <Providers publicEnv={publicEnv}>{children}</Providers>
      </body>
    </html>
  );
}
