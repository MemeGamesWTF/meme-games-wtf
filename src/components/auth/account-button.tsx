"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { createPortal } from "react-dom";
import { useAccount } from "@/components/auth/auth-provider";
import { AppIcon } from "@/components/ui/app-icon";
import { LockIcon } from "@/components/ui/lock-icon";
import { Button, ButtonLink, type ButtonProps } from "@/components/ui/button";

type AccountButtonProps = {
  buttonClassName?: string;
  buttonSize?: ButtonProps["size"];
  buttonVariant?: ButtonProps["variant"];
};

function getIdentityLabel(
  displayName: string | null | undefined,
  username: string | null | undefined,
) {
  return displayName?.trim() || username?.trim() || "PLAYER";
}

export function AccountButton({
  buttonClassName = "",
  buttonSize = "sm",
  buttonVariant = "ghost",
}: AccountButtonProps) {
  const {
    configured,
    loading,
    user,
    profile,
    error,
    sendMagicLink,
    signOut,
    clearError,
  } = useAccount();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isMenuOpen) return;

    function closeMenu(event: MouseEvent) {
      if (
        !menuRef.current?.contains(event.target as Node) &&
        !triggerRef.current?.contains(event.target as Node)
      ) {
        setIsMenuOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", closeMenu);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", closeMenu);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isModalOpen) return;

    const previousOverflow = document.body.style.overflow;
    const trigger = triggerRef.current;
    document.body.style.overflow = "hidden";
    const focusFrame = window.requestAnimationFrame(() => {
      closeRef.current?.focus();
    });

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsModalOpen(false);
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (!first || !last) return;

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      trigger?.focus();
    };
  }, [isModalOpen]);

  function openControl() {
    clearError();

    if (user) {
      setIsMenuOpen((current) => !current);
    } else {
      setStatus("idle");
      setIsModalOpen(true);
    }
  }

  async function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    const sent = await sendMagicLink(email);
    setStatus(sent ? "sent" : "idle");
  }

  const identity = getIdentityLabel(profile?.display_name, profile?.username);

  return (
    <div className="relative">
      <Button
        ref={triggerRef}
        variant={buttonVariant}
        size={buttonSize}
        className={`max-w-36 ${buttonClassName}`}
        onClick={openControl}
        disabled={loading}
        aria-haspopup={user ? "menu" : "dialog"}
        aria-expanded={isMenuOpen || isModalOpen}
        aria-label={user ? `${identity}. Open account menu.` : "Sign In"}
      >
        {loading ? "Account..." : user ? (
          <span className="truncate">{identity}</span>
        ) : (
          "Sign In"
        )}
      </Button>

      {isMenuOpen && user ? (
        <div
          ref={menuRef}
          role="menu"
          aria-label="Account menu"
          className="premium-panel absolute right-0 top-[calc(100%+0.6rem)] z-[70] w-56 rounded-[var(--radius-panel)] p-3"
        >
          <div className="border-b border-border px-2 pb-3">
            <p className="truncate font-semibold text-foreground">{identity}</p>
            <p className="mt-1 text-xs font-semibold text-accent-lime">
              Signed in
            </p>
          </div>
          <div className="mt-2 grid gap-1">
            <Link
              href="/profile"
              role="menuitem"
              className="rounded-[var(--radius-control)] px-3 py-2.5 text-sm font-semibold text-foreground-muted transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              onClick={() => setIsMenuOpen(false)}
            >
              Profile
            </Link>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start px-3"
              role="menuitem"
              onClick={async () => {
                await signOut();
                setIsMenuOpen(false);
              }}
            >
              Log Out
            </Button>
          </div>
        </div>
      ) : null}

      {isModalOpen
        ? createPortal(
            <div className="fixed inset-0 z-[130] grid place-items-center p-4 sm:p-6">
              <button
                type="button"
                className="absolute inset-0 bg-background/80 backdrop-blur-sm"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close sign in dialog"
                tabIndex={-1}
              />
              <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="sign-in-title"
                aria-describedby="sign-in-description"
                className="premium-panel route-content-enter relative w-full max-w-md rounded-[var(--radius-feature)] p-5 sm:p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="type-label text-accent-purple">
                      MemeGames account
                    </p>
                    <h2 id="sign-in-title" className="mt-1 text-2xl font-semibold text-foreground">
                      {status === "sent" ? "Check Your Email" : "Welcome Back"}
                    </h2>
                  </div>
                  <Button
                    ref={closeRef}
                    variant="ghost"
                    size="sm"
                    className="size-11 shrink-0 px-0"
                    onClick={() => setIsModalOpen(false)}
                    aria-label="Close sign in dialog"
                  >
                    <AppIcon name="x" size={20} />
                  </Button>
                </div>

                {!configured ? (
                  <div className="mt-5 rounded-[var(--radius-panel)] border border-warning/35 bg-warning/10 p-4">
                    <p className="font-semibold text-warning">ACCOUNT SYSTEM NOT CONFIGURED</p>
                    <p id="sign-in-description" className="mt-2 text-sm leading-6 text-foreground-muted">
                      Add the public Supabase URL and publishable key to enable sign in. The rest of MemeGames remains available.
                    </p>
                  </div>
                ) : status === "sent" ? (
                  <div className="mt-5">
                    <div className="icon-tile grid size-12 place-items-center rounded-[var(--radius-control)] text-accent-cyan">
                      <AppIcon name="message" size={23} />
                    </div>
                    <p id="sign-in-description" className="mt-4 leading-7 text-foreground-muted">
                      We sent you a secure sign-in link. Open it on this device to continue.
                    </p>
                    <Button
                      variant="outline"
                      className="mt-5 w-full"
                      onClick={() => {
                        clearError();
                        setStatus("idle");
                      }}
                    >
                      Use Another Email
                    </Button>
                  </div>
                ) : (
                  <form className="mt-5" onSubmit={submitEmail}>
                    <p id="sign-in-description" className="text-sm leading-6 text-foreground-muted">
                      Sign in to save your progress, scores and MemeGames identity.
                    </p>
                    {/* Locked until X sign in is set up. Re-enable with onClick={() => void signInWithX()}. */}
                    <Button type="button" size="lg" variant="outline" className="mt-5 inline-flex w-full cursor-not-allowed items-center justify-center gap-2 opacity-70" aria-disabled="true" title="Coming soon" onClick={(event) => event.preventDefault()}>
                      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-current"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
                      Sign in with X <LockIcon />
                      <span className="sr-only">Coming soon</span>
                    </Button>
                    <p className="my-4 text-center text-xs text-foreground-muted">or use your email</p>
                    <label htmlFor="account-email" className="block text-sm font-semibold text-foreground">
                      Email
                    </label>
                    <input
                      id="account-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                      className="interactive-field mt-2 h-12 w-full rounded-[var(--radius-control)] border border-border-strong bg-surface-elevated px-4 text-foreground outline-none placeholder:text-foreground-subtle"
                    />
                    {error ? (
                      <p className="mt-3 text-sm font-semibold text-accent-pink" role="alert">
                        {error}
                      </p>
                    ) : null}
                    <Button type="submit" size="lg" className="mt-5 w-full" disabled={status === "sending"}>
                      {status === "sending" ? "Sending..." : "Send Login Link"}
                    </Button>
                    <p className="mt-4 text-center text-xs leading-5 text-foreground-muted">
                      Passwordless and secure. No password required.
                    </p>
                  </form>
                )}
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

export function MobileAccountPanel() {
  const { loading, user, profile, signOut } = useAccount();
  const identity = getIdentityLabel(profile?.display_name, profile?.username);

  if (loading || !user) {
    return (
      <AccountButton
        buttonVariant="secondary"
        buttonSize="md"
        buttonClassName="w-full max-w-none"
      />
    );
  }

  return (
    <div className="premium-panel-soft rounded-[var(--radius-card)] p-3">
      <div className="px-1 pb-3">
        <p className="truncate font-semibold text-foreground">{identity}</p>
        <p className="mt-1 text-xs font-semibold text-accent-lime">Signed in</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <ButtonLink href="/profile" variant="secondary" size="sm">
          Profile
        </ButtonLink>
        <Button variant="ghost" size="sm" onClick={() => void signOut()}>
          Log Out
        </Button>
      </div>
    </div>
  );
}
