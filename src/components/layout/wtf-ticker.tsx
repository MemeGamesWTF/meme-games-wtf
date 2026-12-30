"use client";

import { apiFetch } from "@/lib/browser-api";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppIcon } from "@/components/ui/app-icon";

type MarketData = {
  priceUsd: number;
  priceChange24h: number | null;
  volume24h: number | null;
  marketCap: number | null;
  updatedAt: string;
  source: string;
};

type TickerState = "loading" | "live" | "delayed" | "unavailable";

const REFRESH_INTERVAL_MS = 30_000;
const STALE_AFTER_MS = 60_000;

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function parseMarketData(value: unknown): MarketData | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const data = value as Partial<MarketData> & { status?: unknown };

  if (
    data.status !== "available" ||
    !isFiniteNumber(data.priceUsd) ||
    data.priceUsd <= 0 ||
    typeof data.updatedAt !== "string" ||
    typeof data.source !== "string"
  ) {
    return null;
  }

  return {
    priceUsd: data.priceUsd,
    priceChange24h: isFiniteNumber(data.priceChange24h) ? data.priceChange24h : null,
    volume24h: isFiniteNumber(data.volume24h) ? data.volume24h : null,
    marketCap: isFiniteNumber(data.marketCap) ? data.marketCap : null,
    updatedAt: data.updatedAt,
    source: data.source,
  };
}

function formatPrice(value: number) {
  if (value >= 100) return `$${value.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
  if (value >= 1) return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`;
  if (value >= 0.01) return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 6 })}`;

  return `$${value.toLocaleString("en-US", {
    minimumSignificantDigits: 3,
    maximumSignificantDigits: 6,
    useGrouping: false,
  })}`;
}

function formatCompactUsd(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatAge(updatedAt: string, now: number) {
  const seconds = Math.max(0, Math.floor((now - new Date(updatedAt).getTime()) / 1_000));
  if (seconds < 5) return "JUST NOW";
  if (seconds < 60) return `${seconds}S AGO`;
  return `${Math.floor(seconds / 60)}M AGO`;
}

function Direction({ value }: { value: number }) {
  const name = value > 0 ? "trend-up" : value < 0 ? "trend-down" : "minus";
  return <AppIcon name={name} size={13} strokeWidth={2.4} />;
}

function TickerItems({ data, now }: { data: MarketData; now: number }) {
  const changeTone = data.priceChange24h === null
    ? "text-foreground"
    : data.priceChange24h > 0
      ? "text-accent-lime"
      : data.priceChange24h < 0
        ? "text-accent-pink"
        : "text-foreground";

  return (
    <>
      <span className="wtf-ticker-metric"><span>PRICE</span><strong>{formatPrice(data.priceUsd)}</strong></span>
      {data.priceChange24h !== null ? (
        <span className={`wtf-ticker-metric ${changeTone}`}>
          <span>24H</span>
          <strong className="inline-flex items-center gap-1"><Direction value={data.priceChange24h} />{Math.abs(data.priceChange24h).toFixed(2)}%</strong>
        </span>
      ) : null}
      {data.volume24h !== null ? <span className="wtf-ticker-metric"><span>VOL 24H</span><strong>{formatCompactUsd(data.volume24h)}</strong></span> : null}
      {data.marketCap !== null ? <span className="wtf-ticker-metric"><span>MARKET CAP</span><strong>{formatCompactUsd(data.marketCap)}</strong></span> : null}
      <span className="wtf-ticker-metric"><span>UPDATED</span><strong>{formatAge(data.updatedAt, now)}</strong></span>
      <span className="wtf-ticker-source">SOURCE {data.source.toUpperCase()}</span>
    </>
  );
}

export function WtfTicker() {
  const [data, setData] = useState<MarketData | null>(null);
  const [state, setState] = useState<TickerState>("loading");
  const [now, setNow] = useState(() => Date.now());
  const dataRef = useRef<MarketData | null>(null);

  const load = useCallback(async () => {
    try {
      const response = await apiFetch("/api/wtf/market", { cache: "no-store" });
      const payload: unknown = await response.json();
      const next = response.ok ? parseMarketData(payload) : null;

      if (!next) {
        setState((current) => current === "live" || current === "delayed" ? "delayed" : "unavailable");
        return;
      }

      dataRef.current = next;
      setData(next);
      setNow(Date.now());
      setState(Date.now() - new Date(next.updatedAt).getTime() > STALE_AFTER_MS ? "delayed" : "live");
    } catch {
      setState((current) => current === "live" || current === "delayed" ? "delayed" : "unavailable");
    }
  }, []);

  useEffect(() => {
    const initialFrame = window.requestAnimationFrame(() => void load());
    const refresh = window.setInterval(() => void load(), REFRESH_INTERVAL_MS);
    const age = window.setInterval(() => {
      setNow(Date.now());
      setState((current) => {
        const currentData = dataRef.current;
        if (!currentData || current === "unavailable" || current === "loading") return current;
        return Date.now() - new Date(currentData.updatedAt).getTime() > STALE_AFTER_MS ? "delayed" : "live";
      });
    }, 10_000);

    return () => {
      window.cancelAnimationFrame(initialFrame);
      window.clearInterval(refresh);
      window.clearInterval(age);
    };
  }, [load]);

  const status = useMemo(() => {
    if (state === "live") return { label: "LIVE", tone: "text-accent-lime", dot: "bg-accent-lime" };
    if (state === "delayed") return { label: "DELAYED", tone: "text-warning", dot: "bg-warning" };
    if (state === "unavailable") return { label: "DATA UNAVAILABLE", tone: "text-foreground-muted", dot: "bg-foreground-subtle" };
    return { label: "LOADING", tone: "text-foreground-muted", dot: "bg-accent-cyan" };
  }, [state]);

  // No price feed, so no empty bar across the top.
  if (!data) return null;

  const content = <TickerItems data={data} now={now} />;

  return (
    <section className="wtf-ticker" aria-label="$WTF market information" aria-live="polite">
      <div className="wtf-ticker-label"><span>$WTF</span> LIVE</div>
      <div className="wtf-ticker-window">
        <div className="wtf-ticker-track">
          <div className="wtf-ticker-segment">{content}</div>
          <div className="wtf-ticker-segment" aria-hidden="true">{content}</div>
        </div>
      </div>
      <div className={`wtf-ticker-status ${status.tone}`}><span className={`size-1.5 rounded-full ${status.dot}`} aria-hidden="true" />{status.label}</div>
    </section>
  );
}
