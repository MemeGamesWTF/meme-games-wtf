"use client";

import { apiFetch } from "@/lib/browser-api";
import { useEffect, useState } from "react";
import { AccountButton } from "@/components/auth/account-button";
import { useAccount } from "@/components/auth/auth-provider";
import { ChallengeCard } from "@/components/games/challenge-card";
import { GameSlider } from "@/components/games/game-slider";
import { useLeaderboard } from "@/components/leaderboard/use-leaderboard";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { useAccountWallet } from "@/components/wallet/account-wallet-provider";
import {
  MegaBattleAccessGate,
  canEnterMegaBattle,
} from "@/components/wallet/mega-battle-access-gate";
import { WalletButton } from "@/components/wallet/wallet-button";
import { useWtfEligibility } from "@/components/wallet/wtf-eligibility-provider";
import { useWallet } from "@/components/wallet/wallet-provider";
import {
  battleChallenges,
  battleGames,
  battleMissions,
  battleTeams,
  battleTimeline,
  type BattleTeam,
  type BattleTeamId,
} from "@/data/mega-battle";
import { leaderboardPlayerName } from "@/lib/leaderboard";
import { competitionStateCopy } from "@/lib/competitions";
import { SymbolIcon } from "@/components/ui/symbol-icon";

const TEAM_STORAGE_KEY = "memegames-mega-battle-team";

function readStoredTeam(publicKey: string) {
  try {
    const storedValue = window.localStorage.getItem(TEAM_STORAGE_KEY);

    if (!storedValue) {
      return null;
    }

    const stored = JSON.parse(storedValue) as {
      wallet?: unknown;
      team?: unknown;
    };

    if (
      stored.wallet === publicKey &&
      (stored.team === "chaos" || stored.team === "glitch")
    ) {
      return stored.team;
    }
  } catch {
    // Malformed or unavailable storage must never grant battle access.
  }

  return null;
}

function storeSelectedTeam(publicKey: string, team: BattleTeamId) {
  try {
    window.localStorage.setItem(
      TEAM_STORAGE_KEY,
      JSON.stringify({ wallet: publicKey, team }),
    );
  } catch {
    // Team selection remains usable for the current page session.
  }
}

function formatCampaignEnd(value: string | undefined) {
  if (!value) return "Campaign schedule from backend";
  return `Ends ${new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(value))} UTC`;
}

function ProgressBar({ value, maximum, label }: { value: number; maximum: number; label: string }) {
  const percentage = Math.min(100, Math.round((value / maximum) * 100));

  return (
    <div className="h-2 overflow-hidden rounded-[var(--radius-pill)] bg-border" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={maximum} aria-valuenow={value}>
      <span className="block h-full rounded-[var(--radius-pill)] bg-[linear-gradient(90deg,var(--primary),var(--accent-cyan))] shadow-[0_0_14px_rgba(139,61,255,0.35)]" style={{ width: `${percentage}%` }} />
    </div>
  );
}

function TeamCard({ team, selected, accessGranted, competitionLive, score, supporters, onSelect }: { team: BattleTeam; selected: boolean; accessGranted: boolean; competitionLive: boolean; score: number; supporters: number; onSelect: (team: BattleTeamId) => void | Promise<void> }) {
  const isChaos = team.id === "chaos";

  return (
    <article className={`interactive-card relative overflow-hidden rounded-[var(--radius-feature)] border p-5 motion-reduce:transform-none sm:p-7 ${selected ? isChaos ? "border-accent-pink/70 bg-accent-pink/10 shadow-[0_18px_44px_rgba(255,79,191,0.14)]" : "border-accent-cyan/70 bg-accent-cyan/10 shadow-[0_18px_44px_rgba(43,217,254,0.14)]" : "border-border bg-surface"}`}>
      <div className={`absolute -right-20 -top-20 size-56 rounded-full blur-3xl ${isChaos ? "bg-accent-pink/15" : "bg-accent-cyan/15"}`} aria-hidden="true" />
      <div className="relative">
        <div className={`hero-art-grid flex aspect-[16/7] items-center justify-center overflow-hidden rounded-[var(--radius-card)] border text-7xl ${isChaos ? "border-accent-pink/35 bg-[linear-gradient(135deg,rgba(255,79,191,0.3),rgba(139,61,255,0.13))] text-accent-pink" : "border-accent-cyan/35 bg-[linear-gradient(135deg,rgba(43,217,254,0.28),rgba(139,61,255,0.13))] text-accent-cyan"}`} role="img" aria-label={`${team.name} abstract battle artwork`}>
          <span className="drop-shadow-[0_0_24px_currentColor]" aria-hidden="true"><SymbolIcon symbol={team.symbol} size={72} /></span>
        </div>
        <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
          <div><p className={`type-label  ${isChaos ? "text-accent-pink" : "text-accent-cyan"}`}>Battle faction</p><h3 className="mt-1 text-3xl font-semibold tracking-tight text-foreground">{team.name}</h3></div>
          {selected ? <Badge variant={isChaos ? "pink" : "cyan"}>{accessGranted ? "Your Team" : "Saved Team"}</Badge> : null}
        </div>
        <p className="mt-3 max-w-xl text-sm leading-6 text-foreground-muted">{team.identity}</p>
        <dl className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-[var(--radius-control)] border border-border bg-surface-elevated p-3"><dt className="text-xs font-semibold text-foreground-muted">Supporters</dt><dd className="mt-1 font-semibold text-foreground">{supporters.toLocaleString("en-US")}</dd></div>
          <div className="rounded-[var(--radius-control)] border border-border bg-surface-elevated p-3"><dt className="text-xs font-semibold text-foreground-muted">Battle score</dt><dd className="mt-1 font-semibold text-foreground">{score.toLocaleString("en-US")}</dd></div>
        </dl>
        <MegaBattleAccessGate
          className="mt-5 w-full"
          connectLabel="CONNECT WALLET TO SELECT"
          eligibleLabel={selected ? "TEAM SELECTED" : `SELECT ${team.name.toUpperCase()}`}
          ineligibleLabel="ACCESS REQUIRED"
          onGranted={() => onSelect(team.id)}
          variant={selected ? "secondary" : "primary"}
          disabled={!competitionLive}
          disabledLabel="BATTLE CLOSED"
        />
      </div>
    </article>
  );
}

function WtfAccessStatus() {
  const displayEligibility = useWtfEligibility();
  const accountWallet = useAccountWallet();
  const { user } = useAccount();
  const { connected } = useWallet();

  if (!user) {
    return (
      <div className="mt-5" role="status">
        <Badge variant="default">ACCOUNT REQUIRED</Badge>
        <p className="mt-3 text-sm font-semibold text-foreground">SIGN IN TO LINK YOUR WALLET.</p>
        <div className="mt-4"><AccountButton buttonVariant="primary" buttonSize="md" buttonClassName="max-w-none" /></div>
      </div>
    );
  }

  if (!connected) {
    return (
      <div className="mt-5" role="status">
        <Badge variant="default">NOT CONNECTED</Badge>
        <p className="mt-3 text-sm font-semibold text-foreground">
          CONNECT YOUR WALLET TO CHECK ACCESS.
        </p>
        <WalletButton
          announceStatus={false}
          className="mt-4"
          buttonSize="md"
          disconnectedLabel="CONNECT WALLET"
        />
      </div>
    );
  }

  if (accountWallet.loading || accountWallet.linking) {
    return (
      <div className="mt-5" role="status" aria-live="polite">
        <Badge variant="default">{accountWallet.linking ? "VERIFYING WALLET" : "CHECKING SECURE ACCESS"}</Badge>
        <p className="mt-3 text-sm font-semibold text-foreground-muted">{accountWallet.feedback || "CHECKING YOUR VERIFIED ACCOUNT WALLET..."}</p>
      </div>
    );
  }

  if (!accountWallet.snapshot.linkedWallet) {
    return (
      <div className="mt-5" role="status">
        <Badge variant="purple">NOT LINKED</Badge>
        <p className="mt-3 text-sm font-semibold text-foreground">LINK YOUR CONNECTED WALLET TO YOUR MEMEGAMES ACCOUNT.</p>
        <p className="mt-2 text-xs leading-5 text-foreground-muted">This does not cost gas. You are only proving wallet ownership.</p>
        <Button className="mt-4" onClick={() => void accountWallet.linkCurrentWallet()}>Link Wallet</Button>
        {accountWallet.feedback ? <p className="mt-3 text-xs font-semibold text-foreground-muted">{accountWallet.feedback}</p> : null}
      </div>
    );
  }

  if (!accountWallet.connectedMatchesLinked) {
    return (
      <div className="mt-5" role="status">
        <Badge variant="pink">WRONG WALLET</Badge>
        <p className="mt-3 text-sm font-semibold text-foreground">CONNECTED WALLET IS NOT LINKED TO THIS ACCOUNT.</p>
        <p className="mt-2 text-sm text-foreground-muted">Connect your verified account wallet to continue.</p>
        <WalletButton announceStatus={false} className="mt-4" buttonSize="md" />
      </div>
    );
  }

  if (accountWallet.snapshot.status === "eligible" && accountWallet.snapshot.eligibility) {
    return (
      <div className="mt-5" role="status" aria-live="polite">
        <Badge variant="lime">Server verified</Badge>
        <p className="mt-3 text-sm font-semibold text-foreground">
          YOU CAN ENTER MEGA BATTLE.
        </p>
        <p className="mt-2 text-sm text-foreground-muted">
          Verified balance: {accountWallet.snapshot.eligibility.balance} $WTF · Required: {accountWallet.snapshot.eligibility.minimumRequired} $WTF
        </p>
        <Button className="mt-4" variant="outline" onClick={() => void accountWallet.refresh()}>Refresh Secure Check</Button>
        <p className="mt-3 text-[0.68rem] font-semibold text-foreground-muted">Browser precheck only: {displayEligibility.balance ?? "—"} $WTF</p>
      </div>
    );
  }

  if (accountWallet.snapshot.status === "ineligible" && accountWallet.snapshot.eligibility) {
    return (
      <div className="mt-5" role="status" aria-live="polite">
        <Badge className="border-warning/35 bg-warning/10 text-warning">ACCESS REQUIRED</Badge>
        <p className="mt-3 text-sm font-semibold text-foreground">YOUR VERIFIED WALLET DOES NOT CURRENTLY MEET THE $WTF REQUIREMENT.</p>
        <p className="mt-2 text-sm text-foreground-muted">Verified balance: {accountWallet.snapshot.eligibility.balance} $WTF · Required: {accountWallet.snapshot.eligibility.minimumRequired} $WTF</p>
        <Button className="mt-4" variant="outline" onClick={() => void accountWallet.refresh()}>Refresh Secure Check</Button>
      </div>
    );
  }

  return (
    <div className="mt-5" role="alert">
      <Badge variant="pink">UNABLE TO VERIFY ACCESS</Badge>
      <p className="mt-3 text-sm font-semibold text-foreground-muted">{accountWallet.snapshot.error ?? "WE COULDN'T VERIFY $WTF ACCESS RIGHT NOW. TRY AGAIN."}</p>
      <Button className="mt-4" variant="outline" onClick={() => void accountWallet.refresh()}>Retry Secure Check</Button>
    </div>
  );
}

export function SeasonPage() {
  const [teamSelection, setTeamSelection] = useState<{
    walletPublicKey: string;
    team: BattleTeamId;
  } | null>(null);
  const [participationMessage, setParticipationMessage] = useState("");
  const { user } = useAccount();
  const accountWallet = useAccountWallet();
  const { data: battleLeaderboard, state: battleLeaderboardState, reload: reloadBattleLeaderboard } = useLeaderboard("mega-battle", "all-time", 1, 25);
  const { connected, publicKey } = useWallet();
  const backendSelectedTeam = battleLeaderboard?.currentUser?.teamSlug === "chaos" || battleLeaderboard?.currentUser?.teamSlug === "glitch"
    ? battleLeaderboard.currentUser.teamSlug
    : null;
  const accessGranted = canEnterMegaBattle(accountWallet.snapshot.status, accountWallet.connectedMatchesLinked);
  const selectedTeam =
    backendSelectedTeam ?? (accessGranted && connected && publicKey && teamSelection?.walletPublicKey === publicKey
      ? teamSelection.team
      : null);
  const chaosTeam = battleLeaderboard?.teams.find((team) => team.slug === "chaos");
  const glitchTeam = battleLeaderboard?.teams.find((team) => team.slug === "glitch");
  const chaosScore = chaosTeam?.score ?? 0;
  const glitchScore = glitchTeam?.score ?? 0;
  const totalBattleScore = chaosScore + glitchScore;
  const chaosShare = totalBattleScore > 0 ? Math.round((chaosScore / totalBattleScore) * 100) : 50;
  const competitionStatus = battleLeaderboard?.competition?.status ?? "live";
  const lifecycle = competitionStateCopy(competitionStatus);
  const competitionLive = competitionStatus === "live";
  const competitionComplete = competitionStatus === "settled" || competitionStatus === "archived";
  const winningTeam = battleLeaderboard?.teams.find((team) => team.isWinner);
  const battleLeaders = battleLeaderboard?.frozen
    ? battleLeaderboard.entries.filter((entry) => entry.isWinner).slice(0, 5)
    : battleLeaderboard?.entries.slice(0, 5) ?? [];

  useEffect(() => {
    const restoreFrame = window.requestAnimationFrame(() => {
      const storedTeam =
        connected && publicKey ? readStoredTeam(publicKey) : null;
      setTeamSelection(
        storedTeam && publicKey
          ? { walletPublicKey: publicKey, team: storedTeam }
          : null,
      );
    });

    return () => window.cancelAnimationFrame(restoreFrame);
  }, [connected, publicKey]);

  async function selectTeam(team: BattleTeamId) {
    if (!competitionLive || !accessGranted || !publicKey) {
      return;
    }

    if (!user || accountWallet.snapshot.linkedWallet?.address !== publicKey) return;

    const response = await apiFetch("/api/mega-battle/entry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ teamSlug: team, walletAddress: publicKey }),
    });
    if (!response.ok) {
      setParticipationMessage("We couldn't securely authorize that team selection. Refresh your wallet access and try again.");
      return;
    }
    setTeamSelection({ walletPublicKey: publicKey, team });
    storeSelectedTeam(publicKey, team);
    setParticipationMessage("Team selection saved to your MemeGames account.");
    await reloadBattleLeaderboard();
  }

  function scrollToTeams() {
    document.getElementById("choose-your-side")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  }

  return (
    <div className="space-y-12 sm:space-y-14">
      <section aria-labelledby="mega-battle-title" className="season-page-hero relative overflow-hidden rounded-[var(--radius-feature)] border border-accent-purple/40 bg-[radial-gradient(circle_at_80%_18%,rgba(43,217,254,0.2),transparent_28%),radial-gradient(circle_at_58%_92%,rgba(255,79,191,0.16),transparent_32%),linear-gradient(135deg,rgba(87,29,177,0.96),rgba(28,20,64,0.98)_54%,rgba(8,38,64,0.98))] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.13),0_24px_56px_rgba(3,6,15,0.34)] sm:p-8 lg:p-10">
        <div className="hero-art-grid absolute inset-0 opacity-70" aria-hidden="true" />
        <div className="relative grid items-center gap-9 lg:grid-cols-[1.08fr_0.92fr]">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="purple">Mega Battle 01</Badge><Badge variant="lime">$WTF Holder Access</Badge>
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-white/75"><span className="size-1.5 rounded-full bg-current" aria-hidden="true" />{lifecycle.label}</span>
            </div>
            <p className="mt-7 type-label text-accent-cyan">{formatCampaignEnd(battleLeaderboard?.competition?.endsAt)}</p>
            <h1 id="mega-battle-title" className="mt-2 max-w-2xl text-4xl font-semibold leading-[0.92] tracking-[-0.045em] text-white sm:text-6xl">Two teams.<br />One battle.<br />One winner.</h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-white/75 sm:text-lg">Choose your side. Play the games. Push your team to victory.</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <MegaBattleAccessGate
                className="w-full sm:w-auto"
                connectLabel="CONNECT WALLET TO ENTER"
                eligibleLabel="ENTER MEGA BATTLE"
                ineligibleLabel="ACCESS REQUIRED"
                onGranted={scrollToTeams}
                size="lg"
                disabled={!competitionLive}
                disabledLabel={competitionComplete ? "BATTLE COMPLETE" : lifecycle.label.toUpperCase()}
              />
              <ButtonLink href="#battle-rules" variant="outline" size="lg" className="border-white/25 bg-white/5 text-white hover:bg-white/10">View Battle Rules</ButtonLink>
            </div>
          </div>
          <div className="relative rounded-[var(--radius-card)] border border-white/15 bg-black/20 p-5 shadow-2xl shadow-black/25 backdrop-blur-sm sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div><p className="text-xs font-semibold text-white/55">Team Chaos</p><p className="mt-1 text-2xl font-semibold text-white">{chaosScore.toLocaleString("en-US")}</p></div>
              <span className="text-lg font-semibold text-white/50">VS</span>
              <div className="text-right"><p className="text-xs font-semibold text-white/55">Team Glitch</p><p className="mt-1 text-2xl font-semibold text-white">{glitchScore.toLocaleString("en-US")}</p></div>
            </div>
            <div className="mt-5 flex h-4 overflow-hidden rounded-[var(--radius-pill)] bg-white/10" role="img" aria-label={`Team Chaos has ${chaosShare} percent of current battle points`}>
              <span className="h-full bg-[linear-gradient(90deg,var(--accent-pink),var(--primary))]" style={{ width: `${chaosShare}%` }} /><span className="h-full flex-1 bg-[linear-gradient(90deg,var(--accent-cyan),#1677ff)]" />
            </div>
            <p className="mt-3 text-center text-xs font-semibold text-white/55">Live game points · updates during the battle</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {battleTeams.map((team) => <div key={team.id} className="rounded-[var(--radius-control)] border border-white/12 bg-white/5 p-4 text-center"><span className={`text-3xl ${team.id === "chaos" ? "text-accent-pink" : "text-accent-cyan"}`} aria-hidden="true"><SymbolIcon symbol={team.symbol} size={28} /></span><p className="mt-2 text-sm font-semibold text-white">{team.name}</p></div>)}
            </div>
          </div>
        </div>
      </section>

      {!competitionLive ? <section className="premium-panel-soft rounded-[var(--radius-panel)] border-primary/30 p-5 text-center" aria-live="polite"><p className="type-label text-accent-purple">{competitionComplete ? "Battle Complete" : lifecycle.label}</p><p className="mt-2 text-sm font-semibold text-foreground-muted">{lifecycle.message}</p>{winningTeam ? <p className="mt-3 text-lg font-semibold text-foreground">Winner: {winningTeam.name}</p> : null}{battleLeaderboard?.frozen ? <p className="mt-2 text-xs font-semibold text-accent-lime">Official frozen result · {battleLeaderboard.rulesVersion}</p> : null}</section> : null}

      <section id="choose-your-side" className="scroll-mt-24" aria-labelledby="choose-side-title">
        <SectionHeading id="choose-side-title" title="⚔️ Choose Your Side" description="Your games, missions and challenge scores will contribute to the team you select." eyebrow={selectedTeam ? `Selected: Team ${selectedTeam === "chaos" ? "Chaos" : "Glitch"}` : "Mega Battle 01"} />
        <div className="relative mt-6 grid gap-4 lg:grid-cols-2">
          {battleTeams.map((team) => {
            const realTeam = battleLeaderboard?.teams.find((entry) => entry.slug === team.id);
            return <TeamCard key={team.id} team={team} selected={selectedTeam === team.id} accessGranted={accessGranted} competitionLive={competitionLive} score={realTeam?.score ?? 0} supporters={realTeam?.memberCount ?? 0} onSelect={selectTeam} />;
          })}
          <span className="pointer-events-none absolute left-1/2 top-1/2 z-10 hidden size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface text-sm font-semibold text-foreground shadow-xl lg:flex" aria-hidden="true">VS</span>
        </div>
      </section>

      <section aria-labelledby="live-score-title" className="premium-panel rounded-[var(--radius-panel)] p-5 sm:p-7">
        <div className="text-center"><p className="type-label text-accent-lime">{battleLeaderboard?.frozen ? "Official final result" : "Battle points · live score"}</p><h2 id="live-score-title" className="mt-2 text-3xl font-semibold tracking-tight text-foreground">{battleLeaderboard?.frozen ? "Final Battle Score" : "Live Battle Score"}</h2></div>
        <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-end gap-3 sm:gap-6">
          <div><p className="text-sm font-semibold text-accent-pink">Team Chaos</p><p className="mt-1 text-2xl font-semibold text-foreground sm:text-4xl">{chaosScore.toLocaleString("en-US")}</p></div>
          <span className="pb-1 text-sm font-semibold text-foreground-muted">VS</span>
          <div className="text-right"><p className="text-sm font-semibold text-accent-cyan">Team Glitch</p><p className="mt-1 text-2xl font-semibold text-foreground sm:text-4xl">{glitchScore.toLocaleString("en-US")}</p></div>
        </div>
        <div className="mt-6 flex h-5 overflow-hidden rounded-[var(--radius-pill)] bg-border" role="progressbar" aria-label="Team Chaos share of total battle points" aria-valuemin={0} aria-valuemax={100} aria-valuenow={chaosShare}><span className="h-full bg-[linear-gradient(90deg,var(--accent-pink),var(--primary))]" style={{ width: `${chaosShare}%` }} /><span className="h-full flex-1 bg-[linear-gradient(90deg,var(--accent-cyan),#1677ff)]" /></div>
        <p className="mt-3 text-center text-xs font-semibold text-foreground-muted">Game and challenge points only · not financial value</p>
      </section>

      <section aria-labelledby="battle-progress-title" className="premium-panel rounded-[var(--radius-panel)] p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div><p className="type-label text-accent-purple">Your Battle Progress</p><h2 id="battle-progress-title" className="mt-2 text-3xl font-semibold tracking-tight text-foreground">{battleLeaderboard?.currentUser ? `${battleLeaderboard.currentUser.score.toLocaleString("en-US")} Team Points` : "Join a team to begin"}</h2></div>
          <p className="text-sm font-semibold text-foreground-muted">Only valid battle-game scores contribute.</p>
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-6">
          {[["Team", battleLeaderboard?.currentUser?.teamName ?? (selectedTeam ? `Team ${selectedTeam === "chaos" ? "Chaos" : "Glitch"}` : "Not selected")], ["Battle rank", battleLeaderboard?.currentUser ? `#${battleLeaderboard.currentUser.rank}` : "—"], ["Team points", battleLeaderboard?.currentUser ? battleLeaderboard.currentUser.score.toLocaleString("en-US") : "—"], ["Contributions", battleLeaderboard?.currentUser ? battleLeaderboard.currentUser.gamesCompleted.toLocaleString("en-US") : "—"], ["Period", "Campaign total"], ["Status", battleLeaderboardState === "ready" ? "Live data" : "Unavailable"]].map(([label, value]) => <div key={label} className="rounded-[var(--radius-control)] border border-border bg-surface-elevated p-4"><dt className="text-xs font-semibold text-foreground-muted">{label}</dt><dd className="mt-2 text-lg font-semibold text-foreground">{value}</dd></div>)}
        </dl>
      </section>

      <section id="battle-missions" className="scroll-mt-24" aria-labelledby="battle-missions-title">
        <SectionHeading id="battle-missions-title" title="🎯 Battle Missions" description="Complete objectives to earn Battle XP, badges and team points." eyebrow="Active missions" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {battleMissions.map((mission) => <article key={mission.id} className="premium-panel-soft rounded-[var(--radius-card)] p-5"><div className="flex items-start justify-between gap-4"><div><Badge variant="purple">{mission.status}</Badge><h3 className="mt-4 text-lg font-semibold text-foreground">{mission.title}</h3></div><span className="shrink-0 text-right text-sm font-semibold text-accent-cyan">{mission.reward}</span></div><div className="mt-6"><ProgressBar value={mission.value} maximum={mission.maximum} label={`${mission.title}: ${mission.progress}`} /></div><p className="mt-2 text-xs font-semibold text-foreground-muted">{mission.progress}</p></article>)}
        </div>
      </section>

      <GameSlider
        title="⚡ Battle Games"
        description="Six limited-time games where every run adds points to the fight."
        games={battleGames}
        cardVariant="featured"
        linkGames={false}
        renderGameAction={(game) => (
          <MegaBattleAccessGate
            className="shrink-0"
            connectLabel="CONNECT"
            eligibleLabel="PLAY"
            ineligibleLabel="ACCESS REQUIRED"
            onGranted={() => setParticipationMessage(`${game.title} battle entry is coming soon.`)}
            size="sm"
            disabled={!competitionLive}
            disabledLabel="CLOSED"
          />
        )}
      />

      {participationMessage ? (
        <p
          className="rounded-[var(--radius-control)] border border-accent-cyan/25 bg-accent-cyan/5 px-4 py-3 text-sm font-semibold text-foreground"
          role="status"
          aria-live="polite"
        >
          {participationMessage}
        </p>
      ) : null}

      <section aria-labelledby="battle-challenges-title">
        <SectionHeading id="battle-challenges-title" title="🔥 Live Battle Challenges" description="Join live events and earn team-point boosts before time runs out." eyebrow="Live now" />
        <div className="mt-6 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{battleChallenges.map((challenge) => <ChallengeCard key={challenge.id} challenge={challenge} action={<MegaBattleAccessGate className="w-full" connectLabel="CONNECT WALLET TO JOIN" eligibleLabel="JOIN CHALLENGE" ineligibleLabel="ACCESS REQUIRED" onGranted={() => setParticipationMessage(`${challenge.title} challenge entry is coming soon.`)} disabled={!competitionLive} disabledLabel="CHALLENGE CLOSED" />} />)}</div>
      </section>

      <section aria-labelledby="team-leaderboard-title">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><SectionHeading id="team-leaderboard-title" title={battleLeaderboard?.frozen ? "🏆 Official Winning Top 5" : "🏆 Current Top Players"} description={battleLeaderboard?.frozen ? "The official qualified players from the winning team." : "The current leaders by valid team-point contributions. No winner is declared before settlement."} /><ButtonLink href="/leaderboard" variant="ghost" size="sm" className="self-start sm:shrink-0">View Full Leaderboard</ButtonLink></div>
        {battleLeaderboardState === "loading" ? <div className="premium-panel mt-5 h-40 rounded-[var(--radius-panel)] motion-reduce:animate-none" aria-label="Loading Mega Battle leaderboard" /> : null}
        {battleLeaderboardState !== "loading" && battleLeaderboardState !== "ready" ? <div className="premium-panel mt-5 rounded-[var(--radius-panel)] p-8 text-center"><p className="font-semibold text-foreground">Unable to load battle standings.</p><p className="mt-2 text-sm text-foreground-muted">Apply the Step 30 migration, then refresh.</p></div> : null}
        {battleLeaderboardState === "ready" && battleLeaders.length === 0 ? <div className="premium-panel mt-5 rounded-[var(--radius-panel)] p-8 text-center"><p className="font-semibold text-foreground">No contributions yet.</p><p className="mt-2 text-sm text-foreground-muted">Be the first player to put points on the board.</p></div> : null}
        <div className="mt-5 space-y-3 md:hidden">{battleLeaders.map((entry) => <article key={entry.userId} className="premium-panel-soft rounded-[var(--radius-card)] p-4"><div className="flex items-center justify-between gap-3"><span className="text-lg font-semibold text-accent-purple">#{entry.rank}</span><Badge variant={entry.teamSlug === "chaos" ? "pink" : "cyan"}>{entry.teamName}</Badge></div><p className="mt-3 font-semibold text-foreground">{leaderboardPlayerName(entry)}</p><dl className="mt-3 text-sm"><dt className="text-foreground-muted">Team points</dt><dd className="font-semibold text-foreground">{entry.score.toLocaleString("en-US")}</dd></dl></article>)}</div>
        {battleLeaders.length > 0 ? <div className="premium-panel mt-5 hidden overflow-hidden rounded-[var(--radius-panel)] md:block"><table className="w-full border-collapse text-left"><thead className="border-b border-border bg-surface-elevated/70 text-xs text-foreground-muted"><tr><th className="px-5 py-4">Rank</th><th className="px-5 py-4">Player</th><th className="px-5 py-4">Team</th><th className="px-5 py-4 text-right">Team Points</th></tr></thead><tbody>{battleLeaders.map((entry) => <tr key={entry.userId} className="border-b border-border/75 last:border-0"><td className="px-5 py-4 font-semibold text-foreground">#{entry.rank}</td><td className="px-5 py-4 font-semibold text-foreground">{leaderboardPlayerName(entry)}</td><td className="px-5 py-4 text-foreground-muted">{entry.teamName}</td><td className="px-5 py-4 text-right font-semibold text-foreground">{entry.score.toLocaleString("en-US")}</td></tr>)}</tbody></table></div> : null}
      </section>

      <section id="battle-rules" aria-labelledby="prize-title" className="premium-panel relative scroll-mt-24 overflow-hidden rounded-[var(--radius-panel)] p-6 sm:p-8">
        <div className="absolute -right-20 -top-20 size-56 rounded-full bg-accent-pink/10 blur-3xl" aria-hidden="true" />
        <div className="relative grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center"><div><p className="type-label text-accent-pink">Mega Battle rules</p><h2 id="prize-title" className="mt-2 text-3xl font-semibold tracking-tight text-foreground">The Winning Team Takes It.</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-foreground-muted">At the end of Mega Battle, one team wins. The top 5 players from the winning team qualify for the main prize pool.</p></div><div className="rounded-[var(--radius-card)] border border-primary/30 bg-primary/10 px-8 py-5 text-center"><p className="text-xs font-semibold text-foreground-muted">Main prize</p><p className="mt-1 text-2xl font-semibold text-foreground">Details TBA</p></div></div>
      </section>

      <section aria-labelledby="wtf-access-title" className="grid gap-4 lg:grid-cols-2">
        <article id="wtf-access-panel" tabIndex={-1} className="premium-panel-soft rounded-[var(--radius-panel)] p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:p-6"><Badge variant="purple">$WTF Holder Access</Badge><h2 id="wtf-access-title" className="mt-4 text-2xl font-semibold text-foreground">Powered by $WTF</h2><p className="mt-3 text-sm leading-6 text-foreground-muted">Mega Battle is designed as a holder-only competition. Only eligible $WTF holders will be able to enter the live battle.</p><WtfAccessStatus /></article>
        <article className="premium-panel-soft rounded-[var(--radius-panel)] p-5 sm:p-6"><Badge variant="cyan">Information Only</Badge><h2 className="mt-4 text-2xl font-semibold text-foreground">Battle Token</h2><p className="mt-3 text-sm leading-6 text-foreground-muted">Each Mega Battle may introduce a limited-lifecycle token tied to that battle. When the battle cycle ends, that token follows the event&apos;s predefined end-of-life rules.</p></article>
      </section>

      <section aria-labelledby="battle-timeline-title">
        <SectionHeading id="battle-timeline-title" title="⌁ Battle Timeline" description="Five phases from team selection to the final battle close." />
        <ol className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{battleTimeline.map((event) => <li key={event.phase} className={`rounded-[var(--radius-card)] border p-5 ${event.status === "Current" ? "border-accent-cyan/45 bg-accent-cyan/8 shadow-[0_0_24px_rgba(43,217,254,0.08)]" : "border-border bg-surface"}`}><div className="flex items-center justify-between gap-3"><span className="text-xl font-semibold text-accent-purple">{event.phase}</span><Badge variant={event.status === "Current" ? "cyan" : event.status === "Complete" ? "lime" : "default"}>{event.status}</Badge></div><h3 className="mt-5 text-lg font-semibold text-foreground">{event.title}</h3><p className="mt-2 text-sm leading-6 text-foreground-muted">{event.detail}</p></li>)}</ol>
      </section>

      <section aria-labelledby="battle-final-title" className="season-final-cta relative overflow-hidden rounded-[var(--radius-feature)] border border-primary/40 bg-[radial-gradient(circle_at_82%_20%,rgba(43,217,254,0.16),transparent_28%),linear-gradient(135deg,rgba(69,25,139,0.95),var(--surface)_58%,rgba(11,43,67,0.95))] px-6 py-12 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_22px_48px_rgba(3,6,15,0.28)] sm:px-10 sm:py-16">
        <p className="type-label text-accent-cyan">Every game counts.</p><h2 id="battle-final-title" className="mx-auto mt-3 max-w-2xl text-4xl font-semibold leading-none tracking-[-0.045em] text-foreground sm:text-5xl">Pick a side.<br />Change the score.</h2>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"><MegaBattleAccessGate connectLabel="CONNECT WALLET TO ENTER" eligibleLabel="ENTER MEGA BATTLE" ineligibleLabel="ACCESS REQUIRED" onGranted={scrollToTeams} size="lg" disabled={!competitionLive} disabledLabel={competitionComplete ? "BATTLE COMPLETE" : "BATTLE CLOSED"} /><ButtonLink href="/leaderboard" variant="outline" size="lg">View Leaderboard</ButtonLink></div>
      </section>
    </div>
  );
}
