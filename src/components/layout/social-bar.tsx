"use client";

import { useState } from "react";

// The token contract address and social links, as published on memegames.wtf.
const contractAddress = "AgDNMAi8r2QS1FQEeTHLsZSmkQKCK7xXP2bR7jQ2pump";
const pool = "7bNW3AZzo8Jc8gFs2Q2a5gEbji8SoDD8YKbvURJfy6M8";

const socials = [
  { label: "X", icon: "/social/x.svg", href: "https://x.com/memegameswtf0" },
  { label: "Instagram", icon: "/social/instagram.svg", href: "https://www.instagram.com/memegameswtf" },
  { label: "TikTok", icon: "/social/tiktok.svg", href: "https://www.tiktok.com/@memegames.wtf" },
  { label: "YouTube", icon: "/social/youtube.svg", href: "https://www.youtube.com/@memegameswtf" },
  { label: "Telegram", icon: "/social/telegram.svg", href: "https://t.me/+XaBx6MstclJhMDE8" },
  { label: "Kick", icon: "/social/kick.svg", href: "https://kick.com/memegameswtf" },
  { label: "GeckoTerminal", icon: "/social/geckoterminal.svg", href: `https://www.geckoterminal.com/solana/pools/${pool}` },
  { label: "Dexscreener", icon: "/social/dexscreener.svg", href: `https://dexscreener.com/solana/${pool}` },
];

export function SocialBar() {
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(contractAddress);
      setCopied("yes");
    } catch {
      setCopied("failed");
    }
    window.setTimeout(() => setCopied(null), 2_000);
  }

  return (
    <div className="mt-10 grid overflow-hidden rounded-[var(--radius-feature)] border-2 border-black bg-[#24105c] shadow-[0_6px_0_#000] lg:grid-cols-[1fr_auto]">
      <div className="min-w-0 p-4 sm:p-6">
        <h2 className="text-sm font-semibold text-[#ffd23f]">$WTF contract address</h2>
        <div className="mt-3 flex flex-col items-stretch gap-2 rounded-[var(--radius-control)] border border-white/15 bg-black/40 p-2 sm:flex-row sm:items-center">
          <p className="min-w-0 flex-1 select-all break-all px-2 py-1 font-mono text-sm font-semibold text-white">{contractAddress}</p>
          <button type="button" onClick={copy} className="h-11 shrink-0 rounded-lg border-2 border-black bg-[#ffd23f] px-4 text-sm font-semibold text-black transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35d8ff] sm:h-10 sm:min-w-28">
            <span aria-live="polite">{copied === "yes" ? "Copied" : copied === "failed" ? "Select and copy" : "Copy"}</span>
          </button>
        </div>
      </div>

      <div className="border-t border-white/10 p-4 sm:p-6 lg:border-l lg:border-t-0">
        <h2 className="text-sm font-semibold text-[#35d8ff]">Follow us on</h2>
        <ul className="mt-3 grid w-fit grid-cols-4 gap-3 sm:grid-cols-8 lg:gap-2.5">
          {socials.map((social) => (
            <li key={social.label}>
              <a
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                title={social.label}
                className="grid size-12 place-items-center rounded-xl border-2 border-black bg-white shadow-[0_4px_0_#000] transition-transform hover:-translate-y-0.5 hover:bg-[#ffd23f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35d8ff] motion-reduce:transform-none lg:size-11"
              >
                {/* Plain img: these are small local SVGs. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={social.icon} alt="" width={24} height={24} className="size-6 object-contain" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
