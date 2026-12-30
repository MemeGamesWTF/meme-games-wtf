export type WalletLinkStatus =
  | "signed-out"
  | "unlinked"
  | "linked"
  | "eligible"
  | "ineligible"
  | "error";

export type WalletChallenge = {
  challengeId: string;
  walletAddress: string;
  network: "devnet";
  message: string;
  expiresAt: string;
};

export type VerifiedWallet = {
  address: string;
  network: "devnet";
  verifiedAt: string;
};

export type ServerWtfEligibility = {
  eligible: boolean;
  balance: string;
  minimumRequired: string;
  checkedAt: string;
};

export type AccountWalletSnapshot = {
  status: WalletLinkStatus;
  linkedWallet: VerifiedWallet | null;
  eligibility: ServerWtfEligibility | null;
  error?: string;
};

export type WalletLinkMessageInput = {
  userId: string;
  walletAddress: string;
  network: "devnet";
  nonce: string;
  issuedAt: string;
  expiresAt: string;
};

export function buildWalletLinkMessage(input: WalletLinkMessageInput) {
  return [
    "MemeGames Wallet Verification",
    "",
    `Account: ${input.userId}`,
    `Wallet: ${input.walletAddress}`,
    `Network: ${input.network}`,
    `Nonce: ${input.nonce}`,
    `Issued At: ${input.issuedAt}`,
    `Expires At: ${input.expiresAt}`,
    "",
    "Purpose: Link this Solana wallet to your MemeGames account.",
    "",
    "This request will not initiate a transaction or spend funds.",
  ].join("\n");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function parseWalletChallenge(value: unknown): WalletChallenge | null {
  if (!isRecord(value)) return null;
  if (
    typeof value.challengeId !== "string" ||
    typeof value.walletAddress !== "string" ||
    value.network !== "devnet" ||
    typeof value.message !== "string" ||
    typeof value.expiresAt !== "string"
  ) return null;

  return {
    challengeId: value.challengeId,
    walletAddress: value.walletAddress,
    network: "devnet",
    message: value.message,
    expiresAt: value.expiresAt,
  };
}

export function parseAccountWalletSnapshot(value: unknown): AccountWalletSnapshot | null {
  if (!isRecord(value)) return null;
  if (!(value.status === "signed-out" || value.status === "unlinked" || value.status === "linked" || value.status === "eligible" || value.status === "ineligible" || value.status === "error")) return null;

  let linkedWallet: VerifiedWallet | null = null;
  if (value.linkedWallet !== null) {
    if (!isRecord(value.linkedWallet) || typeof value.linkedWallet.address !== "string" || value.linkedWallet.network !== "devnet" || typeof value.linkedWallet.verifiedAt !== "string") return null;
    linkedWallet = {
      address: value.linkedWallet.address,
      network: "devnet",
      verifiedAt: value.linkedWallet.verifiedAt,
    };
  }

  let eligibility: ServerWtfEligibility | null = null;
  if (value.eligibility !== null) {
    if (!isRecord(value.eligibility) || typeof value.eligibility.eligible !== "boolean" || typeof value.eligibility.balance !== "string" || typeof value.eligibility.minimumRequired !== "string" || typeof value.eligibility.checkedAt !== "string") return null;
    eligibility = {
      eligible: value.eligibility.eligible,
      balance: value.eligibility.balance,
      minimumRequired: value.eligibility.minimumRequired,
      checkedAt: value.eligibility.checkedAt,
    };
  }

  return {
    status: value.status,
    linkedWallet,
    eligibility,
    error: typeof value.error === "string" ? value.error : undefined,
  };
}
