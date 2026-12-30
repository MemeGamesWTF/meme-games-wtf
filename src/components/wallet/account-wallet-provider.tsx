"use client";

import { apiFetch } from "@/lib/browser-api";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useAccount } from "@/components/auth/auth-provider";
import { useWallet } from "@/components/wallet/wallet-provider";
import { parseAccountWalletSnapshot, parseWalletChallenge, type AccountWalletSnapshot } from "@/lib/wallet-link";

type AccountWalletContextValue = {
  snapshot: AccountWalletSnapshot;
  loading: boolean;
  linking: boolean;
  feedback: string;
  connectedMatchesLinked: boolean;
  linkCurrentWallet: () => Promise<boolean>;
  refresh: () => Promise<void>;
  clearFeedback: () => void;
};

const signedOutSnapshot: AccountWalletSnapshot = { status: "signed-out", linkedWallet: null, eligibility: null };
const AccountWalletContext = createContext<AccountWalletContextValue | null>(null);

function bytesToBase64(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return window.btoa(binary);
}

function safeApiError(value: unknown, fallback: string) {
  return value && typeof value === "object" && !Array.isArray(value) && "error" in value && typeof (value as { error?: unknown }).error === "string"
    ? (value as { error: string }).error.toUpperCase()
    : fallback;
}

function wasSignatureRejected(error: unknown) {
  const message = error instanceof Error ? error.message.toLowerCase() : "";
  return message.includes("reject") || message.includes("declin") || message.includes("cancel") || message.includes("4001");
}

export function AccountWalletProvider({ children }: { children: ReactNode }) {
  const { configured, user, refreshProfile } = useAccount();
  const { connected, publicKey, canSignMessage, signMessage } = useWallet();
  const [snapshot, setSnapshot] = useState<AccountWalletSnapshot>(signedOutSnapshot);
  const [loading, setLoading] = useState(Boolean(configured && user));
  const [linking, setLinking] = useState(false);
  const [feedback, setFeedback] = useState("");

  const loadStatus = useCallback(async () => {
    if (!configured || !user) {
      setSnapshot(signedOutSnapshot);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await apiFetch("/api/wallet/status", { cache: "no-store" });
      const payload: unknown = await response.json();
      const next = response.ok ? parseAccountWalletSnapshot(payload) : null;
      if (!next) throw new Error("STATUS_UNAVAILABLE");
      setSnapshot(next);
    } catch {
      setSnapshot({ status: "error", linkedWallet: null, eligibility: null, error: "SECURE WALLET STATUS IS UNAVAILABLE." });
    } finally {
      setLoading(false);
    }
  }, [configured, user]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => void loadStatus());
    return () => window.cancelAnimationFrame(frame);
  }, [loadStatus]);

  const refresh = useCallback(async () => {
    if (!user) {
      setFeedback("SIGN IN TO CHECK YOUR VERIFIED WALLET.");
      return;
    }
    setLoading(true);
    setFeedback("");
    try {
      const response = await apiFetch("/api/wallet/eligibility", { method: "POST" });
      const payload: unknown = await response.json();
      const next = parseAccountWalletSnapshot(payload);
      if (!next) throw new Error("CHECK_FAILED");
      setSnapshot(next);
      if (!response.ok) setFeedback(next.error ?? "WE COULDN'T VERIFY $WTF ACCESS RIGHT NOW. TRY AGAIN.");
    } catch {
      setFeedback("WE COULDN'T VERIFY $WTF ACCESS RIGHT NOW. TRY AGAIN.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  const linkCurrentWallet = useCallback(async () => {
    setFeedback("");
    if (!user) {
      setFeedback("SIGN IN TO LINK YOUR WALLET.");
      return false;
    }
    if (!connected || !publicKey) {
      setFeedback("CONNECT A SOLANA WALLET FIRST.");
      return false;
    }
    if (snapshot.linkedWallet?.address === publicKey) {
      setFeedback("Wallet verified");
      return true;
    }
    if (snapshot.linkedWallet && snapshot.linkedWallet.address !== publicKey) {
      setFeedback("CONNECTED WALLET IS NOT LINKED TO THIS ACCOUNT. CONNECT YOUR LINKED WALLET.");
      return false;
    }
    if (!canSignMessage) {
      setFeedback("THIS WALLET DOES NOT SUPPORT MESSAGE SIGNING.");
      return false;
    }

    setLinking(true);
    setFeedback("THIS DOES NOT COST GAS. YOU ARE ONLY PROVING WALLET OWNERSHIP.");
    try {
      const challengeResponse = await apiFetch("/api/wallet/challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ walletAddress: publicKey }),
      });
      const challengePayload: unknown = await challengeResponse.json();
      const challenge = challengeResponse.ok ? parseWalletChallenge(challengePayload) : null;
      if (!challenge) {
        setFeedback(safeApiError(challengePayload, "WE COULDN'T START WALLET VERIFICATION. TRY AGAIN."));
        return false;
      }

      let signature: Uint8Array;
      try {
        signature = await signMessage(challenge.message);
      } catch (error) {
        setFeedback(wasSignatureRejected(error)
          ? "WALLET LINK CANCELLED. NO CHANGES WERE MADE."
          : "WE COULDN'T VERIFY THIS WALLET. PLEASE TRY AGAIN.");
        return false;
      }

      const verifyResponse = await apiFetch("/api/wallet/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          challengeId: challenge.challengeId,
          walletAddress: publicKey,
          signature: bytesToBase64(signature),
        }),
      });
      const verifyPayload: unknown = await verifyResponse.json();
      const next = verifyResponse.ok ? parseAccountWalletSnapshot(verifyPayload) : null;
      if (!next) {
        setFeedback(safeApiError(verifyPayload, "WE COULDN'T VERIFY THIS WALLET. PLEASE TRY AGAIN."));
        return false;
      }

      setSnapshot(next);
      setFeedback(next.status === "eligible" ? "Wallet verified · $WTF access eligible" : "Wallet verified");
      await refreshProfile();
      return true;
    } catch {
      setFeedback("WE COULDN'T VERIFY THIS WALLET. PLEASE TRY AGAIN.");
      return false;
    } finally {
      setLinking(false);
    }
  }, [canSignMessage, connected, publicKey, refreshProfile, signMessage, snapshot.linkedWallet, user]);

  const connectedMatchesLinked = Boolean(publicKey && snapshot.linkedWallet?.address === publicKey);
  const value = useMemo<AccountWalletContextValue>(() => ({
    snapshot,
    loading,
    linking,
    feedback,
    connectedMatchesLinked,
    linkCurrentWallet,
    refresh,
    clearFeedback: () => setFeedback(""),
  }), [connectedMatchesLinked, feedback, linkCurrentWallet, linking, loading, refresh, snapshot]);

  return <AccountWalletContext.Provider value={value}>{children}</AccountWalletContext.Provider>;
}

export function useAccountWallet() {
  const context = useContext(AccountWalletContext);
  if (!context) throw new Error("useAccountWallet must be used inside AccountWalletProvider.");
  return context;
}
