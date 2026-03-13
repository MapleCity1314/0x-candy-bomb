import type { NextConfig } from "next";
import { parse } from "dotenv";
import { existsSync, readFileSync } from "fs";
import { resolve } from "path";

function readEnvFile(path: string) {
  if (!existsSync(path)) return {};
  return parse(readFileSync(path));
}

const rootEnv = readEnvFile(resolve(process.cwd(), "../.env"));
const appEnv = readEnvFile(resolve(process.cwd(), ".env"));
const appLocalEnv = readEnvFile(resolve(process.cwd(), ".env.local"));

const mergedEnv = {
  ...rootEnv,
  ...appEnv,
  ...appLocalEnv,
};

const nextConfig: NextConfig = {
  reactCompiler: true,
  env: {
    ANTHROPIC_API_KEY: mergedEnv.ANTHROPIC_API_KEY ?? "",
    ANTHROPIC_BASE_URL: mergedEnv.ANTHROPIC_BASE_URL ?? "",
    NEXT_PUBLIC_WALLETCONNECT_ID: mergedEnv.NEXT_PUBLIC_WALLETCONNECT_ID ?? "",
    NEXT_PUBLIC_CONTRACT_ADDRESS: mergedEnv.NEXT_PUBLIC_CONTRACT_ADDRESS ?? "",
    NEXT_PUBLIC_SEPOLIA_RPC_URL: mergedEnv.NEXT_PUBLIC_SEPOLIA_RPC_URL ?? "",
  },
};

export default nextConfig;
