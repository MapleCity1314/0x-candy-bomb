import { t } from "./i18n";

export function parseContractError(error: unknown): string {
  if (!error || typeof error !== "object") return t.errors.unknown;

  const err = error as Record<string, unknown>;

  // viem / wagmi error types use a `name` field
  const name = (err.name as string) ?? "";
  const message = ((err.message as string) ?? "").toLowerCase();
  const shortMessage = ((err.shortMessage as string) ?? "").toLowerCase();

  // User rejected in wallet
  if (
    name === "UserRejectedRequestError" ||
    message.includes("user rejected") ||
    message.includes("user denied") ||
    shortMessage.includes("user rejected")
  ) {
    return t.errors.userRejected;
  }

  // Insufficient funds
  if (
    name === "InsufficientFundsError" ||
    message.includes("insufficient funds") ||
    shortMessage.includes("insufficient funds")
  ) {
    return t.errors.insufficientFunds;
  }

  // Chain mismatch
  if (
    name === "ChainMismatchError" ||
    message.includes("chain mismatch") ||
    message.includes("wrong network")
  ) {
    return t.errors.chainMismatch;
  }

  if (message.includes("next_public_sepolia_rpc_url")) {
    return t.errors.missingRpc;
  }

  if (message.includes("next_public_contract_address")) {
    return t.errors.missingContractAddress;
  }

  // Contract revert — try to extract reason
  if (
    name === "ContractFunctionRevertedError" ||
    message.includes("reverted")
  ) {
    // Check for known contract error strings
    if (message.includes("already active") || message.includes("GameAlreadyActive")) {
      return t.errors.gameAlreadyActive;
    }
    if (message.includes("no active game") || message.includes("NoActiveGame")) {
      return t.errors.noActiveGame;
    }
    if (message.includes("bet") && message.includes("invalid")) {
      return t.errors.invalidBet;
    }
    return t.errors.contractRevert;
  }

  return t.errors.unknown;
}
