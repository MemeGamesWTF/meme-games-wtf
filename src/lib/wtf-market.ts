import { isSolanaPublicKey } from "@/lib/wtf-token";

const DEX_SCREENER_API = "https://api.dexscreener.com/token-pairs/v1/solana";

type DexScreenerPair = {
  baseToken?: { address?: unknown };
  quoteToken?: { address?: unknown };
  priceUsd?: unknown;
  priceChange?: { h24?: unknown } | null;
  volume?: { h24?: unknown } | null;
  liquidity?: { usd?: unknown } | null;
  marketCap?: unknown;
};

export type WtfMarketData = {
  priceUsd: number;
  priceChange24h: number | null;
  volume24h: number | null;
  marketCap: number | null;
  updatedAt: string;
  source: "DEX Screener";
};

function finiteNumber(value: unknown, options: { positive?: boolean } = {}) {
  const parsed = typeof value === "number" ? value : typeof value === "string" ? Number(value) : Number.NaN;

  if (!Number.isFinite(parsed) || (options.positive && parsed <= 0)) {
    return null;
  }

  return parsed;
}

function liquidity(pair: DexScreenerPair) {
  return finiteNumber(pair.liquidity?.usd) ?? 0;
}

export async function getWtfMarketData(): Promise<WtfMarketData | null> {
  const mint = process.env.NEXT_PUBLIC_WTF_MARKET_MINT?.trim() ?? "";

  if (!isSolanaPublicKey(mint)) {
    return null;
  }

  let response: Response;

  try {
    response = await fetch(`${DEX_SCREENER_API}/${encodeURIComponent(mint)}`, {
      headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(6_000),
    });
  } catch {
    return null;
  }

  if (!response.ok) {
    return null;
  }

  let payload: unknown;

  try {
    payload = await response.json();
  } catch {
    return null;
  }

  if (!Array.isArray(payload)) {
    return null;
  }

  const pairs = payload.filter((value): value is DexScreenerPair => {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const pair = value as DexScreenerPair;
    return pair.baseToken?.address === mint || pair.quoteToken?.address === mint;
  });

  const pair = pairs
    .filter((candidate) => finiteNumber(candidate.priceUsd, { positive: true }) !== null)
    .sort((left, right) => liquidity(right) - liquidity(left))[0];

  if (!pair) {
    return null;
  }

  const priceUsd = finiteNumber(pair.priceUsd, { positive: true });
  if (priceUsd === null) return null;

  return {
    priceUsd,
    priceChange24h: finiteNumber(pair.priceChange?.h24),
    volume24h: finiteNumber(pair.volume?.h24),
    marketCap: finiteNumber(pair.marketCap),
    updatedAt: new Date().toISOString(),
    source: "DEX Screener",
  };
}
