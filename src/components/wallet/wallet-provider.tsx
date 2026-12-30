"use client";

import { getWallets } from "@wallet-standard/app";
import type { Wallet, WalletAccount } from "@wallet-standard/base";
import {
  StandardConnect,
  StandardDisconnect,
  StandardEvents,
  type StandardConnectFeature,
  type StandardDisconnectFeature,
  type StandardEventsFeature,
} from "@wallet-standard/features";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  solanaNetwork,
  solanaNetworkLabel,
} from "@/lib/solana-config";

type WalletStatus =
  | "disconnected"
  | "connecting"
  | "reconnecting"
  | "connected"
  | "disconnecting";

type ConnectFeature = StandardConnectFeature[typeof StandardConnect];
type DisconnectFeature = StandardDisconnectFeature[typeof StandardDisconnect];
type EventsFeature = StandardEventsFeature[typeof StandardEvents];
type SolanaSignMessageFeature = {
  version: string;
  signMessage: (...inputs: readonly {
    account: WalletAccount;
    message: Uint8Array;
  }[]) => Promise<readonly {
    signedMessage: Uint8Array;
    signature: Uint8Array;
  }[]>;
};

const SolanaSignMessage = "solana:signMessage";

type WalletContextValue = {
  wallets: readonly Wallet[];
  ready: boolean;
  status: WalletStatus;
  connected: boolean;
  publicKey: string | null;
  walletName: string | null;
  network: typeof solanaNetwork;
  networkLabel: string;
  error: string | null;
  canSignMessage: boolean;
  connect: (wallet: Wallet) => Promise<boolean>;
  disconnect: () => Promise<void>;
  signMessage: (message: string) => Promise<Uint8Array>;
  clearError: () => void;
};

const WALLET_STORAGE_KEY = "memegames-solana-wallet";

const WalletContext = createContext<WalletContextValue | null>(null);

function readStoredWalletName() {
  try {
    return window.localStorage.getItem(WALLET_STORAGE_KEY);
  } catch {
    return null;
  }
}

function storeWalletName(walletName: string) {
  try {
    window.localStorage.setItem(WALLET_STORAGE_KEY, walletName);
  } catch {
    // Connection remains usable when storage is blocked; only auto-connect is unavailable.
  }
}

function removeStoredWalletName() {
  try {
    window.localStorage.removeItem(WALLET_STORAGE_KEY);
  } catch {
    // There is no stored credential or secret to recover.
  }
}

function getConnectFeature(wallet: Wallet) {
  return wallet.features[StandardConnect] as ConnectFeature | undefined;
}

function getDisconnectFeature(wallet: Wallet) {
  return wallet.features[StandardDisconnect] as DisconnectFeature | undefined;
}

function getEventsFeature(wallet: Wallet) {
  return wallet.features[StandardEvents] as EventsFeature | undefined;
}

function getSignMessageFeature(wallet: Wallet) {
  return wallet.features[SolanaSignMessage] as SolanaSignMessageFeature | undefined;
}

function isCompatibleSolanaWallet(wallet: Wallet) {
  return (
    wallet.chains.some((chain) => chain.startsWith("solana:")) &&
    Boolean(getConnectFeature(wallet))
  );
}

function getSolanaAccount(accounts: readonly WalletAccount[]) {
  return (
    accounts.find((account) =>
      account.chains.some((chain) => chain.startsWith("solana:")),
    ) ?? null
  );
}

function getConnectionError(error: unknown) {
  const message = error instanceof Error ? error.message.toLowerCase() : "";

  if (
    message.includes("reject") ||
    message.includes("declin") ||
    message.includes("cancel") ||
    message.includes("closed") ||
    message.includes("4001")
  ) {
    return "CONNECTION CANCELLED. YOUR WALLET WAS NOT CONNECTED.";
  }

  return "CONNECTION FAILED. WE COULDN'T CONNECT YOUR WALLET. PLEASE TRY AGAIN.";
}

function logWalletError(label: string, error: unknown) {
  if (process.env.NODE_ENV !== "production") {
    console.warn(`[MemeGames wallet] ${label}`, error);
  }
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [wallets, setWallets] = useState<readonly Wallet[]>([]);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState<WalletStatus>("disconnected");
  const [selectedWallet, setSelectedWallet] = useState<Wallet | null>(null);
  const [account, setAccount] = useState<WalletAccount | null>(null);
  const [error, setError] = useState<string | null>(null);
  const autoConnectAttempted = useRef(false);

  const clearConnection = useCallback(() => {
    setSelectedWallet(null);
    setAccount(null);
    removeStoredWalletName();
  }, []);

  useEffect(() => {
    try {
      const registry = getWallets();
      const refreshWallets = () => {
        setWallets(registry.get().filter(isCompatibleSolanaWallet));
        setReady(true);
      };

      refreshWallets();
      const unregisterRegister = registry.on("register", refreshWallets);
      const unregisterUnregister = registry.on("unregister", refreshWallets);

      return () => {
        unregisterRegister();
        unregisterUnregister();
      };
    } catch (discoveryError) {
      logWalletError("Wallet discovery failed", discoveryError);
      const failureFrame = window.requestAnimationFrame(() => {
        setWallets([]);
        setReady(true);
        setError("WALLET CONNECTION IS UNAVAILABLE. PLEASE TRY AGAIN.");
      });

      return () => window.cancelAnimationFrame(failureFrame);
    }
  }, []);

  useEffect(() => {
    if (!selectedWallet) {
      return;
    }

    const eventsFeature = getEventsFeature(selectedWallet);

    if (!eventsFeature) {
      return;
    }

    return eventsFeature.on("change", ({ accounts }) => {
      if (!accounts) {
        return;
      }

      const nextAccount = getSolanaAccount(accounts);
      setAccount(nextAccount);

      if (!nextAccount) {
        clearConnection();
        setStatus("disconnected");
      }
    });
  }, [clearConnection, selectedWallet]);

  useEffect(() => {
    if (!ready || autoConnectAttempted.current) {
      return;
    }

    const storedWalletName = readStoredWalletName();

    if (!storedWalletName) {
      autoConnectAttempted.current = true;
      return;
    }

    const storedWallet = wallets.find(
      (wallet) => wallet.name === storedWalletName,
    );

    if (!storedWallet) {
      return;
    }

    autoConnectAttempted.current = true;
    const walletToReconnect = storedWallet;
    let cancelled = false;

    async function reconnect() {
      setStatus("reconnecting");

      try {
        const existingAccount = getSolanaAccount(walletToReconnect.accounts);
        const result = existingAccount
          ? { accounts: walletToReconnect.accounts }
          : await getConnectFeature(walletToReconnect)?.connect({ silent: true });
        const nextAccount = result
          ? getSolanaAccount(result.accounts)
          : null;

        if (cancelled) {
          return;
        }

        if (!nextAccount) {
          clearConnection();
          setStatus("disconnected");
          return;
        }

        setSelectedWallet(walletToReconnect);
        setAccount(nextAccount);
        setStatus("connected");
      } catch (reconnectError) {
        if (!cancelled) {
          logWalletError("Auto-connect failed", reconnectError);
          clearConnection();
          setStatus("disconnected");
        }
      }
    }

    void reconnect();

    return () => {
      cancelled = true;
    };
  }, [clearConnection, ready, wallets]);

  const connect = useCallback(async (wallet: Wallet) => {
    const connectFeature = getConnectFeature(wallet);

    if (!connectFeature) {
      setError("NO COMPATIBLE SOLANA WALLET FOUND");
      return false;
    }

    setError(null);
    setStatus("connecting");

    try {
      const result = await connectFeature.connect();
      const nextAccount = getSolanaAccount(result.accounts);

      if (!nextAccount) {
        throw new Error("The wallet did not provide a Solana account.");
      }

      setSelectedWallet(wallet);
      setAccount(nextAccount);
      storeWalletName(wallet.name);
      setStatus("connected");
      return true;
    } catch (connectionError) {
      logWalletError("Connection failed", connectionError);
      setSelectedWallet(null);
      setAccount(null);
      removeStoredWalletName();
      setError(getConnectionError(connectionError));
      setStatus("disconnected");
      return false;
    }
  }, []);

  const disconnect = useCallback(async () => {
    if (!selectedWallet) {
      return;
    }

    setError(null);
    setStatus("disconnecting");

    try {
      await getDisconnectFeature(selectedWallet)?.disconnect();
    } catch (disconnectError) {
      logWalletError("Disconnect failed", disconnectError);
      setError("WALLET DISCONNECTED FROM MEMEGAMES.");
    } finally {
      clearConnection();
      setStatus("disconnected");
    }
  }, [clearConnection, selectedWallet]);

  const signMessage = useCallback(async (message: string) => {
    if (!selectedWallet || !account) throw new Error("WALLET_NOT_CONNECTED");
    const feature = getSignMessageFeature(selectedWallet);
    if (!feature || !account.features.includes(SolanaSignMessage)) throw new Error("SIGN_MESSAGE_UNSUPPORTED");

    const messageBytes = new TextEncoder().encode(message);
    const outputs = await feature.signMessage({ account, message: messageBytes });
    const output = outputs[0];
    if (!output || output.signedMessage.length !== messageBytes.length) throw new Error("SIGNATURE_FAILED");
    for (let index = 0; index < messageBytes.length; index += 1) {
      if (output.signedMessage[index] !== messageBytes[index]) throw new Error("SIGNED_MESSAGE_MISMATCH");
    }
    return new Uint8Array(output.signature);
  }, [account, selectedWallet]);

  const value = useMemo<WalletContextValue>(
    () => ({
      wallets,
      ready,
      status,
      connected: status === "connected" && Boolean(account),
      publicKey: account?.address ?? null,
      walletName: selectedWallet?.name ?? null,
      network: solanaNetwork,
      networkLabel: solanaNetworkLabel,
      error,
      canSignMessage: Boolean(selectedWallet && account && getSignMessageFeature(selectedWallet) && account.features.includes(SolanaSignMessage)),
      connect,
      disconnect,
      signMessage,
      clearError: () => setError(null),
    }),
    [account, connect, disconnect, error, ready, selectedWallet, signMessage, status, wallets],
  );

  return (
    <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);

  if (!context) {
    throw new Error("useWallet must be used inside WalletProvider.");
  }

  return context;
}
