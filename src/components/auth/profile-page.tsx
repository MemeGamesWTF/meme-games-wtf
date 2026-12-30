"use client";

import { useState, type FormEvent } from "react";
import { AccountButton } from "@/components/auth/account-button";
import { useAccount } from "@/components/auth/auth-provider";
import { ProfileProgression } from "@/components/auth/profile-progression";
import { ProfileRewards } from "@/components/auth/profile-rewards";
import { AppIcon } from "@/components/ui/app-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProfileSkeleton } from "@/components/ui/skeleton";
import { useAccountWallet } from "@/components/wallet/account-wallet-provider";
import { WalletButton } from "@/components/wallet/wallet-button";
import { useWallet } from "@/components/wallet/wallet-provider";

function shortenAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-6)}`;
}

function memberSince(value: string | undefined) {
  if (!value) return "New player";

  return new Intl.DateTimeFormat("en", {
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function ProfilePageContent() {
  const {
    configured,
    loading,
    user,
    profile,
    error,
    refreshProfile,
  } = useAccount();
  const { connected, publicKey, walletName } = useWallet();
  const accountWallet = useAccountWallet();

  if (!configured) {
    return (
      <section className="premium-panel mx-auto max-w-3xl rounded-[var(--radius-feature)] p-6 sm:p-8" aria-labelledby="profile-unconfigured-title">
        <Badge variant="purple">Account foundation</Badge>
        <h1 id="profile-unconfigured-title" className="mt-5 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
          Account System Not Configured
        </h1>
        <p className="mt-4 max-w-2xl leading-7 text-foreground-muted">
          Add your public Supabase project details to enable passwordless sign in. MemeGames and wallet connection still work without an account.
        </p>
        <div className="mt-6 max-w-xs">
          <AccountButton buttonVariant="primary" buttonSize="lg" buttonClassName="w-full max-w-none" />
        </div>
      </section>
    );
  }

  if (loading) {
    return <ProfileSkeleton />;
  }

  if (!user) {
    return (
      <section className="premium-panel relative mx-auto max-w-3xl overflow-hidden rounded-[var(--radius-feature)] p-6 sm:p-10" aria-labelledby="profile-sign-in-title">
        <div className="hero-art-grid absolute inset-0 opacity-30" aria-hidden="true" />
        <div className="relative">
          <span className="icon-tile grid size-14 place-items-center rounded-[var(--radius-control)] text-accent-purple" aria-hidden="true">
            <AppIcon name="users" size={27} />
          </span>
          <h1 id="profile-sign-in-title" className="mt-6 text-4xl font-semibold tracking-tight text-foreground sm:text-6xl">
            Your MemeGames Identity
          </h1>
          <p className="mt-4 max-w-xl leading-7 text-foreground-muted">
            Sign in with a secure email link to create your player profile. Your Solana wallet remains separate until you choose to verify and link it.
          </p>
          <div className="mt-7 max-w-xs">
            <AccountButton buttonVariant="primary" buttonSize="lg" buttonClassName="w-full max-w-none" />
          </div>
        </div>
      </section>
    );
  }

  if (!profile) {
    return (
      <section className="premium-panel mx-auto max-w-3xl rounded-[var(--radius-feature)] p-6 sm:p-8" aria-labelledby="profile-error-title">
        <Badge variant="pink">Profile unavailable</Badge>
        <h1 id="profile-error-title" className="mt-5 text-3xl font-semibold text-foreground">
          We Couldn&apos;t Load Your Profile
        </h1>
        <p className="mt-3 leading-7 text-foreground-muted">
          Your account is signed in, but its player profile is not ready. Make sure the database migration has been applied, then try again.
        </p>
        {error ? <p className="mt-3 text-sm font-semibold text-accent-pink" role="alert">{error}</p> : null}
        <Button className="mt-6" onClick={() => void refreshProfile()}>
          Try Again
        </Button>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <section className="premium-panel relative overflow-hidden rounded-[var(--radius-feature)] p-6 sm:p-8" aria-labelledby="profile-title">
        <div className="hero-art-grid absolute inset-0 opacity-35" aria-hidden="true" />
        <div className="absolute -right-20 -top-24 size-64 rounded-full bg-accent-purple/15 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <Badge variant="lime">Account active</Badge>
            <h1 id="profile-title" className="mt-5 text-4xl font-semibold tracking-[-0.04em] text-foreground sm:text-6xl">
              {profile.display_name || profile.username || "MemeGames Player"}
            </h1>
            <p className="mt-3 font-semibold text-accent-purple">@{profile.username || "player"}</p>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <ProfileStat label="MemeRank" value={profile.meme_rank} />
            <ProfileStat label="XP" value={profile.xp.toLocaleString()} />
            <ProfileStat label="Member" value={memberSince(profile.created_at)} />
          </div>
        </div>
      </section>

      <ProfileProgression />
      <ProfileRewards />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)]">
        <section className="premium-panel rounded-[var(--radius-panel)] p-5 sm:p-7" aria-labelledby="edit-profile-title">
          <p className="type-label text-accent-purple">MemeGames identity</p>
          <h2 id="edit-profile-title" className="mt-2 text-2xl font-semibold text-foreground">
            Edit Profile
          </h2>
          <ProfileEditor
            initialDisplayName={profile.display_name ?? ""}
            initialUsername={profile.username ?? ""}
          />
        </section>

        <div className="space-y-6">
          <section className="premium-panel-soft rounded-[var(--radius-panel)] p-5" aria-labelledby="account-status-title">
            <div className="flex items-center gap-3">
              <span className="icon-tile grid size-11 place-items-center rounded-[var(--radius-control)] text-accent-lime" aria-hidden="true"><AppIcon name="shield" size={22} /></span>
              <div>
                <p className="type-label text-accent-lime">Signed in</p>
                <h2 id="account-status-title" className="mt-1 font-semibold text-foreground">Account Status</h2>
              </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-foreground-muted">Your passwordless MemeGames account is active.</p>
          </section>

          <section className="premium-panel-soft rounded-[var(--radius-panel)] p-5" aria-labelledby="wallet-status-title">
            <div className="flex items-center gap-3">
              <span className="icon-tile grid size-11 place-items-center rounded-[var(--radius-control)] text-accent-cyan" aria-hidden="true"><AppIcon name="bolt" size={22} /></span>
              <div>
                <p className="type-label text-accent-cyan">Secure account wallet</p>
                <h2 id="wallet-status-title" className="mt-1 font-semibold text-foreground">Wallet</h2>
              </div>
            </div>
            <dl className="mt-4 grid gap-3 text-sm">
              <div className="rounded-[var(--radius-control)] border border-border bg-surface p-3">
                <dt className="text-xs font-semibold text-foreground-muted">Connected</dt>
                <dd className="mt-1 font-semibold text-foreground">{connected && publicKey ? shortenAddress(publicKey) : "No wallet connected"}</dd>
                {connected && walletName ? <p className="mt-1 text-xs text-foreground-muted">{walletName}</p> : null}
              </div>
              <div className="rounded-[var(--radius-control)] border border-border bg-surface p-3">
                <dt className="text-xs font-semibold text-foreground-muted">Account Link</dt>
                <dd className={`mt-1 font-semibold ${accountWallet.connectedMatchesLinked ? "text-accent-lime" : accountWallet.snapshot.linkedWallet ? "text-accent-pink" : "text-foreground"}`}>
                  {accountWallet.connectedMatchesLinked ? "Verified" : accountWallet.snapshot.linkedWallet ? "Verified · connected wallet differs" : "Not linked"}
                </dd>
                {accountWallet.snapshot.linkedWallet ? <p className="mt-1 text-xs text-foreground-muted">{shortenAddress(accountWallet.snapshot.linkedWallet.address)} · DEVNET</p> : null}
              </div>
              <div className="rounded-[var(--radius-control)] border border-border bg-surface p-3">
                <dt className="text-xs font-semibold text-foreground-muted">$WTF Access</dt>
                <dd className={`mt-1 font-semibold ${accountWallet.snapshot.status === "eligible" ? "text-accent-lime" : accountWallet.snapshot.status === "error" ? "text-accent-pink" : "text-foreground"}`}>
                  {accountWallet.loading ? "CHECKING..." : accountWallet.snapshot.status === "eligible" ? "ELIGIBLE" : accountWallet.snapshot.status === "ineligible" ? "REQUIRED" : accountWallet.snapshot.status === "error" ? "UNAVAILABLE" : "LINK WALLET TO CHECK"}
                </dd>
                {accountWallet.snapshot.eligibility ? <p className="mt-1 text-xs text-foreground-muted">{accountWallet.snapshot.eligibility.balance} $WTF · Minimum {accountWallet.snapshot.eligibility.minimumRequired}</p> : null}
              </div>
            </dl>
            {!connected ? (
              <WalletButton className="mt-5" buttonClassName="w-full" buttonSize="md" disconnectedLabel="Connect Wallet" />
            ) : !accountWallet.snapshot.linkedWallet ? (
              <Button className="mt-5 w-full" disabled>Wallet linking coming soon</Button>
            ) : accountWallet.connectedMatchesLinked ? (
              <Button variant="outline" className="mt-5 w-full" onClick={() => void accountWallet.refresh()} disabled={accountWallet.loading}>Refresh Secure Access</Button>
            ) : (
              <WalletButton className="mt-5" buttonClassName="w-full" buttonSize="md" disconnectedLabel="Connect Linked Wallet" />
            )}
            <p className="mt-3 text-xs leading-5 text-foreground-muted">Message signing proves ownership. It does not cost gas or create a transaction.</p>
            {accountWallet.feedback ? <p className="mt-2 text-xs font-semibold text-foreground-muted" role="status">{accountWallet.feedback}</p> : null}
          </section>
        </div>
      </div>
    </div>
  );
}

function ProfileStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-[var(--radius-card)] border border-border bg-surface/70 px-3 py-3 text-center sm:px-4">
      <p className="truncate text-sm font-semibold text-foreground sm:text-base">{value}</p>
      <p className="mt-1 text-[0.62rem] font-semibold text-foreground-muted">{label}</p>
    </div>
  );
}

function ProfileEditor({
  initialDisplayName,
  initialUsername,
}: {
  initialDisplayName: string;
  initialUsername: string;
}) {
  const { updateProfile, clearError } = useAccount();
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [username, setUsername] = useState(initialUsername);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const [formMessage, setFormMessage] = useState<string | null>(null);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaveState("saving");
    setFormMessage(null);
    clearError();

    const result = await updateProfile({
      display_name: displayName,
      username,
    });

    if (!result.success) {
      setSaveState("idle");
      setFormMessage(result.message);
      return;
    }

    setSaveState("saved");
    setFormMessage("PROFILE SAVED.");
  }

  return (
    <form className="mt-6 grid gap-5" onSubmit={saveProfile}>
      <div>
        <label htmlFor="profile-display-name" className="text-sm font-semibold text-foreground">Display name</label>
        <input
          id="profile-display-name"
          value={displayName}
          onChange={(event) => {
            setDisplayName(event.target.value);
            setSaveState("idle");
          }}
          minLength={2}
          maxLength={40}
          required
          autoComplete="nickname"
          className="interactive-field mt-2 h-12 w-full rounded-[var(--radius-control)] border border-border-strong bg-surface-elevated px-4 text-foreground outline-none placeholder:text-foreground-subtle"
          placeholder="MemeGames Player"
        />
      </div>
      <div>
        <label htmlFor="profile-username" className="text-sm font-semibold text-foreground">Username</label>
        <div className="relative mt-2">
          <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center font-semibold text-foreground-muted" aria-hidden="true">@</span>
          <input
            id="profile-username"
            value={username}
            onChange={(event) => {
              setUsername(event.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""));
              setSaveState("idle");
            }}
            minLength={3}
            maxLength={24}
            pattern="[a-z0-9_]{3,24}"
            required
            autoComplete="username"
            className="interactive-field h-12 w-full rounded-[var(--radius-control)] border border-border-strong bg-surface-elevated pl-9 pr-4 text-foreground outline-none placeholder:text-foreground-subtle"
            placeholder="internet_player"
          />
        </div>
        <p className="mt-2 text-xs leading-5 text-foreground-muted">3–24 lowercase letters, numbers or underscores.</p>
      </div>
      {formMessage ? (
        <p className={`text-sm font-semibold ${saveState === "saved" ? "text-accent-lime" : "text-accent-pink"}`} role="status">
          {formMessage}
        </p>
      ) : null}
      <Button type="submit" className="w-full sm:w-auto" disabled={saveState === "saving"}>
        {saveState === "saving" ? "Saving..." : "Save Profile"}
      </Button>
    </form>
  );
}
