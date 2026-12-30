"use client";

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
import { useWallet } from "@/components/wallet/wallet-provider";
import {
  WtfTokenQueryError,
  formatWtfBalance,
  meetsWtfMinimum,
  queryWtfBalance,
  wtfMinimumBalance,
  wtfTokenConfiguration,
} from "@/lib/wtf-token";

export type WtfEligibilityStatus =
  | "not-connected"
  | "checking"
  | "eligible"
  | "ineligible"
  | "error"
  | "unconfigured";

type EligibilitySnapshot = {
  status: WtfEligibilityStatus;
  balance: string | null;
  eligible: boolean | null;
  error: string | null;
};

type EligibilityState = EligibilitySnapshot & {
  walletPublicKey: string | null;
};

type WtfEligibilityContextValue = EligibilitySnapshot & {
  requiredBalance: string;
  refresh: () => Promise<void>;
};

const disconnectedState: EligibilityState = {
  status: "not-connected",
  balance: null,
  eligible: null,
  error: null,
  walletPublicKey: null,
};

const WtfEligibilityContext =
  createContext<WtfEligibilityContextValue | null>(null);

export function WtfEligibilityProvider({ children }: { children: ReactNode }) {
  const { connected, publicKey } = useWallet();
  const [state, setState] = useState<EligibilityState>(disconnectedState);
  const requestIdRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  const checkEligibility = useCallback(async () => {
    requestIdRef.current += 1;
    const requestId = requestIdRef.current;
    abortControllerRef.current?.abort();

    if (!connected || !publicKey) {
      abortControllerRef.current = null;
      setState(disconnectedState);
      return;
    }

    if (!wtfTokenConfiguration.configured) {
      abortControllerRef.current = null;
      setState({
        status: "unconfigured",
        balance: null,
        eligible: null,
        error: wtfTokenConfiguration.issue,
        walletPublicKey: publicKey,
      });
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setState({
      status: "checking",
      balance: null,
      eligible: null,
      error: null,
      walletPublicKey: publicKey,
    });

    try {
      const result = await queryWtfBalance(publicKey, controller.signal);

      if (requestId !== requestIdRef.current || controller.signal.aborted) {
        return;
      }

      const eligible = meetsWtfMinimum(result.rawBalance, result.decimals);
      setState({
        status: eligible ? "eligible" : "ineligible",
        balance: formatWtfBalance(result.rawBalance, result.decimals),
        eligible,
        error: null,
        walletPublicKey: publicKey,
      });
    } catch (error) {
      if (
        requestId !== requestIdRef.current ||
        controller.signal.aborted ||
        (error instanceof DOMException && error.name === "AbortError")
      ) {
        return;
      }

      setState({
        status: "error",
        balance: null,
        eligible: null,
        error:
          error instanceof WtfTokenQueryError
            ? error.message
            : "UNABLE TO CHECK $WTF BALANCE. TRY AGAIN.",
        walletPublicKey: publicKey,
      });
    } finally {
      if (requestId === requestIdRef.current) {
        abortControllerRef.current = null;
      }
    }
  }, [connected, publicKey]);

  useEffect(() => {
    const checkFrame = window.requestAnimationFrame(() => {
      void checkEligibility();
    });

    return () => {
      window.cancelAnimationFrame(checkFrame);
      requestIdRef.current += 1;
      abortControllerRef.current?.abort();
    };
  }, [checkEligibility]);

  const value = useMemo<WtfEligibilityContextValue>(
    () => {
      const currentState: EligibilitySnapshot =
        !connected || !publicKey
          ? disconnectedState
          : state.walletPublicKey === publicKey
            ? state
            : {
                status: "checking",
                balance: null,
                eligible: null,
                error: null,
              };

      return {
        status: currentState.status,
        balance: currentState.balance,
        eligible: currentState.eligible,
        error: currentState.error,
        requiredBalance: wtfMinimumBalance,
        refresh: checkEligibility,
      };
    },
    [checkEligibility, connected, publicKey, state],
  );

  return (
    <WtfEligibilityContext.Provider value={value}>
      {children}
    </WtfEligibilityContext.Provider>
  );
}

export function useWtfEligibility() {
  const context = useContext(WtfEligibilityContext);

  if (!context) {
    throw new Error(
      "useWtfEligibility must be used inside WtfEligibilityProvider.",
    );
  }

  return context;
}
