"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "memegames-beta-notice-v1";
const feedbackEmail = process.env.NEXT_PUBLIC_FEEDBACK_EMAIL?.trim();

export function BetaNotice() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let seen = false;
    try {
      seen = Boolean(localStorage.getItem(STORAGE_KEY));
    } catch {}
    if (seen) return;
    const timer = window.setTimeout(() => setOpen(true), 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function close() {
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {}
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={close}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="beta-notice-title"
        className="w-full max-w-md rounded-2xl border border-white/15 bg-[var(--background-soft,#0d1330)] p-6 text-center shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <span className="inline-block rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-accent-cyan">Beta</span>
        <h2 id="beta-notice-title" className="mt-4 text-xl font-semibold text-white">This is a beta site</h2>
        <p className="mt-3 text-sm leading-6 text-white/75">
          You&apos;re early. If you find a bug, a broken game or anything that feels off, tell us and we&apos;ll fix it.
        </p>
        {feedbackEmail ? (
          <a
            href={`mailto:${feedbackEmail}?subject=MemeGames%20beta%20feedback`}
            className="mt-4 inline-block rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold text-accent-cyan hover:bg-white/5"
          >
            {feedbackEmail}
          </a>
        ) : null}
        <button
          type="button"
          onClick={close}
          autoFocus
          className="app-button mt-5 block w-full rounded-lg bg-[var(--primary)] px-4 py-3 text-sm font-semibold text-white"
        >
          Got it, let&apos;s play
        </button>
      </div>
    </div>
  );
}
