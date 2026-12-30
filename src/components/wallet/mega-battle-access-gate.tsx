"use client";

import { AccountButton } from "@/components/auth/account-button";
import { useAccount } from "@/components/auth/auth-provider";
import { Button, type ButtonProps } from "@/components/ui/button";
import { useAccountWallet } from "@/components/wallet/account-wallet-provider";
import { WalletButton } from "@/components/wallet/wallet-button";
import { useWallet } from "@/components/wallet/wallet-provider";
import type { WalletLinkStatus } from "@/lib/wallet-link";

type MegaBattleAccessGateProps = {
  eligibleLabel: string;
  onGranted: () => void;
  className?: string;
  connectLabel?: string;
  ineligibleLabel?: string;
  size?: ButtonProps["size"];
  variant?: ButtonProps["variant"];
  disabled?: boolean;
  disabledLabel?: string;
};

export function canEnterMegaBattle(
  status: WalletLinkStatus,
  connectedMatchesLinked: boolean,
) {
  return status === "eligible" && connectedMatchesLinked;
}

function showAccessExplanation() {
  const accessPanel = document.getElementById("wtf-access-panel");

  accessPanel?.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
    block: "center",
  });
  accessPanel?.focus({ preventScroll: true });
}

export function MegaBattleAccessGate({
  eligibleLabel,
  onGranted,
  className = "",
  connectLabel = "CONNECT WALLET TO ENTER",
  ineligibleLabel = "ACCESS REQUIRED",
  size = "md",
  variant = "primary",
  disabled = false,
  disabledLabel = "BATTLE CLOSED",
}: MegaBattleAccessGateProps) {
  const { user } = useAccount();
  const { connected } = useWallet();
  const accountWallet = useAccountWallet();
  const accessGranted = canEnterMegaBattle(accountWallet.snapshot.status, accountWallet.connectedMatchesLinked);

  if (disabled) {
    return <Button className={className} size={size} variant="outline" disabled>{disabledLabel}</Button>;
  }

  if (!user) {
    return <AccountButton buttonClassName={`${className} max-w-none`} buttonSize={size} buttonVariant={variant} />;
  }

  if (!connected) {
    return (
      <WalletButton
        announceStatus={false}
        className={className}
        buttonSize={size}
        buttonVariant={variant}
        disconnectedLabel={connectLabel}
      />
    );
  }

  if (accountWallet.loading || accountWallet.linking) {
    return (
      <Button className={className} size={size} variant="outline" disabled>
        {accountWallet.linking ? "VERIFYING WALLET..." : "CHECKING ACCESS..."}
      </Button>
    );
  }

  if (!accountWallet.snapshot.linkedWallet) {
    return (
      <Button
        className={className}
        size={size}
        variant={variant}
        onClick={() => void accountWallet.linkCurrentWallet()}
      >
        LINK WALLET
      </Button>
    );
  }

  if (!accountWallet.connectedMatchesLinked) {
    return (
      <Button className={className} size={size} variant="outline" onClick={showAccessExplanation}>
        CONNECT LINKED WALLET
      </Button>
    );
  }

  if (accountWallet.snapshot.status === "error" || accountWallet.snapshot.status === "linked") {
    return (
      <Button className={className} size={size} variant="outline" onClick={() => void accountWallet.refresh()}>
        RETRY SECURE ACCESS CHECK
      </Button>
    );
  }

  if (!accessGranted) {
    return (
      <Button
        className={className}
        size={size}
        variant="outline"
        onClick={showAccessExplanation}
        aria-label={`${ineligibleLabel}. Show $WTF holder requirement.`}
      >
        {ineligibleLabel}
      </Button>
    );
  }

  return (
    <Button
      className={className}
      size={size}
      variant={variant}
      onClick={onGranted}
    >
      {eligibleLabel}
    </Button>
  );
}
