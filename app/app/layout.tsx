import type { Metadata } from "next";
import { Press_Start_2P, Geist_Mono } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

const pixelFont = Press_Start_2P({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-pixel",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CandyBomb | Web3 Candy Game",
  description:
    "Pick candies, dodge bombs, multiply your ETH. A pixel-art Web3 game on Sepolia.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${pixelFont.variable} ${geistMono.variable}`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
