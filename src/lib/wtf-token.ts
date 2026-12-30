import {
  solanaConfigurationIssue,
  solanaNetwork,
  solanaNetworkLabel,
  solanaRpcUrl,
  type SolanaNetwork,
} from "@/lib/solana-config";

const BASE58_ALPHABET =
  "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

const genesisHashes: Record<SolanaNetwork, string> = {
  devnet: "EtWTRABZaYq6iMfeYKouRu166VU2xqa1",
  mainnet: "5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2nd",
};

export const wtfTokenMint =
  process.env.NEXT_PUBLIC_WTF_TOKEN_MINT?.trim() ?? "";
export const wtfMinimumBalance =
  process.env.NEXT_PUBLIC_WTF_MIN_BALANCE?.trim() || "1";

type ParsedDecimal = {
  units: bigint;
  scale: number;
};

type JsonRpcResponse<T> = {
  result?: T;
  error?: {
    code: number;
    message: string;
  };
};

type TokenSupplyResult = {
  value: {
    amount: string;
    decimals: number;
  };
};

type TokenAccountsResult = {
  value: Array<{
    account: {
      data: {
        parsed?: {
          info?: {
            mint?: string;
            tokenAmount?: {
              amount?: string;
              decimals?: number;
            };
          };
        };
      };
    };
  }>;
};

export type WtfBalanceResult = {
  rawBalance: bigint;
  decimals: number;
};

export class WtfTokenQueryError extends Error {
  constructor(
    public readonly kind: "network" | "mint" | "rpc" | "wallet",
    message: string,
  ) {
    super(message);
    this.name = "WtfTokenQueryError";
  }
}

function parseDecimal(value: string): ParsedDecimal | null {
  const match = /^(\d+)(?:\.(\d+))?$/.exec(value.trim());

  if (!match || value.length > 100) {
    return null;
  }

  const fraction = match[2] ?? "";

  return {
    units: BigInt(`${match[1]}${fraction}`),
    scale: fraction.length,
  };
}

export function decodeSolanaPublicKey(value: string) {
  if (value.length < 32 || value.length > 44) {
    return null;
  }

  const bytes = [0];

  for (const character of value) {
    const digit = BASE58_ALPHABET.indexOf(character);

    if (digit < 0) {
      return null;
    }

    let carry = digit;

    for (let index = 0; index < bytes.length; index += 1) {
      carry += bytes[index] * 58;
      bytes[index] = carry & 0xff;
      carry >>= 8;
    }

    while (carry > 0) {
      bytes.push(carry & 0xff);
      carry >>= 8;
    }
  }

  for (
    let index = 0;
    index < value.length - 1 && value[index] === "1";
    index += 1
  ) {
    bytes.push(0);
  }

  return bytes.length === 32 ? Uint8Array.from(bytes.reverse()) : null;
}

export function isSolanaPublicKey(value: string) {
  return decodeSolanaPublicKey(value) !== null;
}

export const wtfTokenConfiguration = (() => {
  if (solanaConfigurationIssue) {
    return {
      configured: false as const,
      issue: solanaConfigurationIssue,
    };
  }

  if (!wtfTokenMint) {
    return {
      configured: false as const,
      issue: "$WTF TOKEN NOT CONFIGURED",
    };
  }

  if (!isSolanaPublicKey(wtfTokenMint)) {
    return {
      configured: false as const,
      issue: "$WTF TOKEN CONFIGURATION IS INVALID",
    };
  }

  if (!parseDecimal(wtfMinimumBalance)) {
    return {
      configured: false as const,
      issue: "$WTF MINIMUM BALANCE IS INVALID",
    };
  }

  return {
    configured: true as const,
    issue: null,
  };
})();

async function rpcRequest<T>(
  method: string,
  params: unknown[],
  signal?: AbortSignal,
) {
  let response: Response;

  try {
    response = await fetch(solanaRpcUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: method, method, params }),
      cache: "no-store",
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }

    throw new WtfTokenQueryError(
      "rpc",
      "UNABLE TO CHECK $WTF BALANCE. TRY AGAIN.",
    );
  }

  if (!response.ok) {
    throw new WtfTokenQueryError(
      "rpc",
      "UNABLE TO CHECK $WTF BALANCE. TRY AGAIN.",
    );
  }

  const payload = (await response.json()) as JsonRpcResponse<T>;

  if (payload.error || payload.result === undefined) {
    const rpcMessage = payload.error?.message.toLowerCase() ?? "";
    const mintUnavailable =
      method === "getTokenSupply" &&
      (rpcMessage.includes("could not find") ||
        rpcMessage.includes("invalid account") ||
        rpcMessage.includes("not a token"));

    if (mintUnavailable) {
      throw new WtfTokenQueryError(
        "mint",
        `THE $WTF TOKEN MINT IS NOT AVAILABLE ON ${solanaNetworkLabel}.`,
      );
    }

    throw new WtfTokenQueryError(
      "rpc",
      "UNABLE TO CHECK $WTF BALANCE. TRY AGAIN.",
    );
  }

  return payload.result;
}

export async function queryWtfBalance(
  owner: string,
  signal?: AbortSignal,
): Promise<WtfBalanceResult> {
  if (!wtfTokenConfiguration.configured) {
    throw new WtfTokenQueryError(
      "mint",
      wtfTokenConfiguration.issue,
    );
  }

  if (!isSolanaPublicKey(owner)) {
    throw new WtfTokenQueryError(
      "wallet",
      "THE CONNECTED WALLET ADDRESS IS INVALID.",
    );
  }

  const genesisHash = await rpcRequest<string>("getGenesisHash", [], signal);

  if (genesisHash !== genesisHashes[solanaNetwork]) {
    throw new WtfTokenQueryError(
      "network",
      `THE CONFIGURED SOLANA RPC DOES NOT MATCH ${solanaNetworkLabel}.`,
    );
  }

  const supply = await rpcRequest<TokenSupplyResult>(
    "getTokenSupply",
    [wtfTokenMint, { commitment: "confirmed" }],
    signal,
  );
  const decimals = supply.value.decimals;

  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 255) {
    throw new WtfTokenQueryError(
      "mint",
      "THE $WTF TOKEN DECIMALS ARE INVALID.",
    );
  }

  const accounts = await rpcRequest<TokenAccountsResult>(
    "getTokenAccountsByOwner",
    [
      owner,
      { mint: wtfTokenMint },
      { commitment: "confirmed", encoding: "jsonParsed" },
    ],
    signal,
  );

  let rawBalance = BigInt(0);

  for (const entry of accounts.value) {
    const info = entry.account.data.parsed?.info;
    const tokenAmount = info?.tokenAmount;

    if (
      info?.mint !== wtfTokenMint ||
      tokenAmount?.amount === undefined ||
      tokenAmount.decimals !== decimals ||
      !/^\d+$/.test(tokenAmount.amount)
    ) {
      throw new WtfTokenQueryError(
        "rpc",
        "UNABLE TO CHECK $WTF BALANCE. TRY AGAIN.",
      );
    }

    rawBalance += BigInt(tokenAmount.amount);
  }

  return { rawBalance, decimals };
}

export function meetsWtfMinimum(rawBalance: bigint, decimals: number) {
  const minimum = parseDecimal(wtfMinimumBalance);

  if (!minimum) {
    return false;
  }

  return (
    rawBalance * BigInt(10) ** BigInt(minimum.scale) >=
    minimum.units * BigInt(10) ** BigInt(decimals)
  );
}

export function formatWtfBalance(rawBalance: bigint, decimals: number) {
  const divisor = BigInt(10) ** BigInt(decimals);
  const integer = rawBalance / divisor;
  const fractional = (rawBalance % divisor)
    .toString()
    .padStart(decimals, "0");
  const decimalValue = decimals > 0 ? `${integer}.${fractional}` : `${integer}`;
  const numericValue = Number(decimalValue);

  if (integer >= BigInt(10_000) && Number.isFinite(numericValue)) {
    return new Intl.NumberFormat("en-US", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(numericValue);
  }

  const formattedInteger = new Intl.NumberFormat("en-US").format(integer);

  if (decimals === 0 || rawBalance === integer * divisor) {
    return formattedInteger;
  }

  const visibleFraction = fractional.slice(0, 4).replace(/0+$/, "");

  if (!visibleFraction) {
    return integer === BigInt(0) ? "<0.0001" : formattedInteger;
  }

  return `${formattedInteger}.${visibleFraction}`;
}

// Client-side token checks are display-only. Prize eligibility and protected
// backend actions must independently verify ownership server-side/on-chain.
