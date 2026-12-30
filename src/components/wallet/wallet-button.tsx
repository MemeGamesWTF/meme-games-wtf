"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { AccountButton } from "@/components/auth/account-button";
import { useAccount } from "@/components/auth/auth-provider";
import { useAccountWallet } from "@/components/wallet/account-wallet-provider";
import { useWtfEligibility } from "@/components/wallet/wtf-eligibility-provider";
import { useWallet } from "@/components/wallet/wallet-provider";
import { Badge } from "@/components/ui/badge";
import { Button, type ButtonProps } from "@/components/ui/button";

function shortenAddress(address: string) {
  return `${address.slice(0, 4)}...${address.slice(-4)}`;
}

type WalletButtonProps = {
  className?: string;
  buttonClassName?: string;
  buttonSize?: ButtonProps["size"];
  buttonVariant?: ButtonProps["variant"];
  disconnectedLabel?: string;
  announceStatus?: boolean;
};

export function WalletButton({
  className = "",
  buttonClassName = "",
  buttonSize = "sm",
  buttonVariant = "outline",
  disconnectedLabel = "Connect Wallet",
  announceStatus = true,
}: WalletButtonProps) {
  const {
    wallets,
    ready,
    status,
    connected,
    publicKey,
    walletName,
    networkLabel,
    error,
    connect,
    disconnect,
    clearError,
  } = useWallet();
  const { user } = useAccount();
  const accountWallet = useAccountWallet();
  const eligibility = useWtfEligibility();
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const busy =
    status === "connecting" ||
    status === "reconnecting" ||
    status === "disconnecting";

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    function handlePointerDown(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        !triggerRef.current?.contains(event.target as Node)
      ) {
        setIsMenuOpen(false);
      }
    }

    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isSelectorOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    const triggerElement = triggerRef.current;
    document.body.style.overflow = "hidden";
    const focusFrame = window.requestAnimationFrame(() => {
      closeRef.current?.focus();
    });

    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setIsSelectorOpen(false);
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) {
        return;
      }

      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (!first || !last) {
        return;
      }

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown, true);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown, true);
      triggerElement?.focus();
    };
  }, [isSelectorOpen]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  function openWalletControl() {
    clearError();
    setCopyError(false);

    if (connected) {
      setIsMenuOpen((current) => !current);
    } else {
      setIsSelectorOpen(true);
    }
  }

  async function handleCopy() {
    if (!publicKey) {
      return;
    }

    try {
      await navigator.clipboard.writeText(publicKey);
      setCopyError(false);
      setCopied(true);

      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }

      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      setCopyError(true);
    }
  }

  async function handleDisconnect() {
    await disconnect();
    setIsMenuOpen(false);
  }

  function handleMenuKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.stopPropagation();
      setIsMenuOpen(false);
      triggerRef.current?.focus();
    }
  }

  const buttonLabel =
    status === "disconnecting"
      ? "Disconnecting..."
      : status === "connecting" || status === "reconnecting"
        ? "Connecting..."
        : connected && publicKey
          ? shortenAddress(publicKey)
          : disconnectedLabel;

  const eligibilityLabel =
    eligibility.status === "eligible"
      ? "ACCESS GRANTED"
      : eligibility.status === "ineligible"
        ? "ACCESS REQUIRED"
        : eligibility.status === "checking"
          ? "CHECKING ACCESS"
          : eligibility.status === "error"
            ? "UNABLE TO VERIFY ACCESS"
            : eligibility.status === "unconfigured"
              ? "ACCESS CHECK UNAVAILABLE"
              : "NOT CONNECTED";
  const secureAccessLabel = accountWallet.snapshot.status === "eligible"
    ? "ELIGIBLE"
    : accountWallet.snapshot.status === "ineligible"
      ? "REQUIRED"
      : accountWallet.snapshot.status === "error"
        ? "UNAVAILABLE"
        : accountWallet.snapshot.linkedWallet
          ? "CHECKING"
          : "NOT LINKED";

  return (
    <div className={`relative ${className}`}>
      <Button
        ref={triggerRef}
        variant={buttonVariant}
        size={buttonSize}
        className={`w-full whitespace-nowrap ${buttonClassName}`}
        onClick={openWalletControl}
        disabled={busy}
        aria-label={
          connected && publicKey
            ? `Wallet connected: ${shortenAddress(publicKey)}. Open wallet menu.`
            : buttonLabel
        }
        aria-haspopup={connected ? "menu" : "dialog"}
        aria-expanded={isMenuOpen || isSelectorOpen}
      >
        {buttonLabel}
      </Button>

      {isMenuOpen && connected && publicKey ? (
        <div
          ref={menuRef}
          role="menu"
          aria-label="Connected wallet"
          onKeyDown={handleMenuKeyDown}
          className="premium-panel absolute right-0 top-[calc(100%+0.6rem)] z-[70] w-[min(19rem,calc(100vw-2rem))] rounded-[var(--radius-panel)] p-4 text-left"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="type-label text-accent-lime">CONNECTED</p>
              <p className="mt-1 font-semibold text-foreground">
                {shortenAddress(publicKey)}
              </p>
              <p className="mt-1 type-meta">{walletName}</p>
              <p className="mt-2 max-w-44 break-all text-[0.68rem] leading-4 text-foreground-muted">
                {publicKey}
              </p>
            </div>
            <span className="shrink-0 rounded-full border border-accent-cyan/25 bg-accent-cyan/10 px-2 py-1 text-[0.65rem] font-semibold text-accent-cyan">
              <span className="sr-only">Network </span>{networkLabel}
            </span>
          </div>

          <section className="mt-4 rounded-[var(--radius-control)] border border-border bg-surface-elevated p-3" aria-label="MemeGames account wallet link" aria-live="polite">
            <div className="flex items-center justify-between gap-3">
              <p className="type-label text-foreground-muted">ACCOUNT LINK</p>
              <Badge variant={accountWallet.connectedMatchesLinked ? "lime" : accountWallet.snapshot.linkedWallet ? "pink" : "default"}>
                {accountWallet.connectedMatchesLinked ? "Verified" : accountWallet.snapshot.linkedWallet ? "Wrong wallet" : "Not linked"}
              </Badge>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-[0.68rem] font-semibold text-foreground-muted">$WTF Secure Access</p>
                <p className="mt-1 text-sm font-semibold text-foreground">{secureAccessLabel}</p>
              </div>
              {!user ? (
                <AccountButton buttonSize="sm" buttonVariant="primary" buttonClassName="max-w-none" />
              ) : !accountWallet.snapshot.linkedWallet ? (
                <Button size="sm" disabled>
                  Linking coming soon
                </Button>
              ) : accountWallet.connectedMatchesLinked ? (
                <Button variant="ghost" size="sm" onClick={() => void accountWallet.refresh()} disabled={accountWallet.loading}>Refresh</Button>
              ) : null}
            </div>
            {accountWallet.feedback ? <p className="mt-2 text-xs font-semibold leading-5 text-foreground-muted">{accountWallet.feedback}</p> : null}
          </section>

          <section
            className="mt-4 rounded-[var(--radius-control)] border border-border bg-surface-elevated p-3"
            aria-label="$WTF holder eligibility"
            aria-live="polite"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="type-label text-foreground-muted">DISPLAY PRECHECK ONLY</p>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2.5 text-xs"
                role="menuitem"
                onClick={() => void eligibility.refresh()}
                disabled={eligibility.status === "checking"}
                aria-label="Refresh $WTF balance and eligibility"
              >
                {eligibility.status === "error" ? "Retry" : "Refresh"}
              </Button>
            </div>
            <dl className="mt-2 grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-3">
              <div>
                <dt className="text-[0.68rem] font-semibold text-foreground-muted">
                  $WTF Balance
                </dt>
                <dd className="mt-1 text-base font-semibold text-foreground">
                  {eligibility.status === "checking"
                    ? "Checking access..."
                    : eligibility.balance ?? "—"}
                </dd>
              </div>
              <div className="text-right">
                <dt className="text-[0.68rem] font-semibold text-foreground-muted">
                  Browser Precheck
                </dt>
                <dd className="mt-1">
                  <Badge
                    variant={
                      eligibility.status === "eligible"
                        ? "lime"
                        : eligibility.status === "error"
                          ? "pink"
                          : "default"
                    }
                    className={
                      eligibility.status === "ineligible" ||
                      eligibility.status === "unconfigured"
                        ? "border-warning/35 bg-warning/10 text-warning"
                        : ""
                    }
                  >
                    {eligibilityLabel}
                  </Badge>
                </dd>
              </div>
            </dl>
            {eligibility.error ? (
              <p className="mt-2 text-xs font-semibold leading-5 text-foreground-muted">
                {eligibility.error}
              </p>
            ) : null}
          </section>

          <div className="mt-4 grid gap-2 border-t border-border pt-4">
            <Button
              variant="secondary"
              size="sm"
              className="w-full"
              role="menuitem"
              onClick={handleCopy}
            >
              {copied ? "Copied" : "Copy address"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="w-full"
              role="menuitem"
              onClick={handleDisconnect}
              disabled={status === "disconnecting"}
            >
              {status === "disconnecting" ? "Disconnecting..." : "Disconnect"}
            </Button>
          </div>

          {copyError ? (
            <p className="mt-3 text-xs font-semibold text-accent-pink" role="alert">
              Unable to copy address. Please try again.
            </p>
          ) : null}
        </div>
      ) : null}

      {isSelectorOpen
        ? createPortal(
            <div className="fixed inset-0 z-[120] grid place-items-center p-4 sm:p-6">
              <button
                type="button"
                className="absolute inset-0 bg-background/80 backdrop-blur-sm"
                onClick={() => setIsSelectorOpen(false)}
                aria-label="Close wallet selection"
                tabIndex={-1}
              />

              <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="wallet-dialog-title"
                aria-describedby="wallet-dialog-description"
                className="premium-panel relative max-h-[min(38rem,calc(100dvh-2rem))] w-full max-w-md overflow-y-auto rounded-[var(--radius-feature)] p-5 sm:p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="type-label text-accent-purple">SOLANA WALLET</p>
                    <h2
                      id="wallet-dialog-title"
                      className="mt-1 text-2xl font-semibold text-foreground"
                    >
                      Connect Wallet
                    </h2>
                  </div>
                  <Button
                    ref={closeRef}
                    variant="ghost"
                    size="sm"
                    className="size-11 shrink-0 px-0 text-xl"
                    onClick={() => setIsSelectorOpen(false)}
                    aria-label="Close wallet selection"
                  >
                    <span aria-hidden="true">×</span>
                  </Button>
                </div>

                <p
                  id="wallet-dialog-description"
                  className="mt-3 type-meta"
                >
                  Choose a compatible wallet. MemeGames only requests your
                  public address and never asks for a seed phrase or private key.
                </p>

                <div className="mt-5 grid gap-2">
                  {!ready ? (
                    <div className="rounded-[var(--radius-control)] border border-border bg-surface-elevated p-4 text-sm text-foreground-muted">
                      Looking for Solana wallets...
                    </div>
                  ) : wallets.length > 0 ? (
                    wallets.map((wallet) => (
                      <Button
                        key={wallet.name}
                        variant="secondary"
                        className="h-12 w-full justify-between px-4"
                        onClick={async () => {
                          const didConnect = await connect(wallet);
                          if (didConnect) {
                            setIsSelectorOpen(false);
                          }
                        }}
                        disabled={busy}
                      >
                        <span>{wallet.name}</span>
                        <span className="text-xs text-foreground-muted">
                          {status === "connecting" ? "CONNECTING..." : "CONNECT"}
                        </span>
                      </Button>
                    ))
                  ) : (
                    <div className="rounded-[var(--radius-panel)] border border-accent-cyan/20 bg-accent-cyan/5 p-5">
                      <p className="font-semibold text-foreground">
                        NO COMPATIBLE SOLANA WALLET FOUND
                      </p>
                      <p className="mt-2 text-sm leading-6 text-foreground-muted">
                        Install or open a Wallet Standard-compatible Solana
                        wallet, then try again.
                      </p>
                      {/* Phone browsers have no wallet extension, so reopen this page inside the Phantom app. */}
                      <a
                        className="mt-4 flex h-12 w-full items-center justify-center rounded-[var(--radius-control)] bg-primary text-sm font-semibold text-white"
                        href="#"
                        onClick={(event) => {
                          event.preventDefault();
                          window.location.href = `https://phantom.app/ul/browse/${encodeURIComponent(window.location.href)}?ref=${encodeURIComponent(window.location.origin)}`;
                        }}
                      >
                        Open in Phantom
                      </a>
                    </div>
                  )}
                </div>

                {error ? (
                  <p
                    className="mt-4 rounded-[var(--radius-control)] border border-accent-pink/25 bg-accent-pink/5 p-3 text-sm font-semibold text-accent-pink"
                    role="alert"
                    aria-live="assertive"
                  >
                    {error}
                  </p>
                ) : null}

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4 text-xs font-semibold text-foreground-muted">
                  <span>Network</span>
                  <span className="text-accent-cyan">{networkLabel}</span>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}

      {announceStatus ? (
        <span className="sr-only" aria-live="polite">
          {connected && publicKey
            ? `Connected to ${walletName} with address ${shortenAddress(publicKey)} on ${networkLabel}.`
            : status === "disconnected"
              ? "Wallet disconnected."
              : buttonLabel}
        </span>
      ) : null}
    </div>
  );
}
