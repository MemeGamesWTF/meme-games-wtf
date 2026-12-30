export type SolanaNetwork = "devnet" | "mainnet";

const requestedNetwork = process.env.NEXT_PUBLIC_SOLANA_NETWORK?.toLowerCase();
const requestedRpcUrl = process.env.NEXT_PUBLIC_SOLANA_RPC_URL?.trim() ?? "";

function isValidRpcUrl(value: string) {
  if (!value) {
    return true;
  }

  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export const solanaConfigurationIssue =
  requestedNetwork &&
  requestedNetwork !== "devnet"
    ? "MEMEGAMES IS CURRENTLY DEVNET ONLY"
    : !isValidRpcUrl(requestedRpcUrl)
      ? "SOLANA RPC CONFIGURATION IS INVALID"
      : null;

export const solanaNetwork: SolanaNetwork = "devnet";

export const solanaChain = "solana:devnet";

const defaultRpcUrls: Record<SolanaNetwork, string> = {
  devnet: "https://api.devnet.solana.com",
  mainnet: "https://api.mainnet-beta.solana.com",
};

export const solanaRpcUrl =
  (isValidRpcUrl(requestedRpcUrl) ? requestedRpcUrl : "") ||
  defaultRpcUrls[solanaNetwork];

export const solanaNetworkLabel = solanaNetwork.toUpperCase();
