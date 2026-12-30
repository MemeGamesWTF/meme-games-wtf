"use client";

import type { Session, User } from "@supabase/supabase-js";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createClient } from "@/lib/supabase/client";
import type {
  Profile,
  ProfileUpdate,
} from "@/lib/supabase/database.types";

type ProfileUpdateResult =
  | { success: true }
  | { success: false; message: string };

type AccountContextValue = {
  configured: boolean;
  loading: boolean;
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  error: string | null;
  sendMagicLink: (email: string) => Promise<boolean>;
  signInWithX: (next?: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (values: ProfileUpdate) => Promise<ProfileUpdateResult>;
  clearError: () => void;
};

const AccountContext = createContext<AccountContextValue | null>(null);
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernamePattern = /^[a-z0-9_]{3,24}$/;

function getFriendlyAuthError() {
  return "WE COULDN'T SIGN YOU IN. PLEASE TRY AGAIN.";
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const userRef = useRef<User | null>(null);

  const loadProfile = useCallback(
    async (nextUser: User | null) => {
      if (!supabase || !nextUser) {
        setProfile(null);
        return;
      }

      const { data, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", nextUser.id)
        .maybeSingle();

      if (profileError || !data) {
        setProfile(null);
        setError(
          "YOUR ACCOUNT IS SIGNED IN, BUT THE PROFILE COULD NOT BE LOADED.",
        );
        return;
      }

      setProfile(data);
      setError(null);
    },
    [supabase],
  );

  useEffect(() => {
    if (!supabase) {
      return;
    }

    const authClient = supabase;
    let active = true;

    const {
      data: { subscription },
    } = authClient.auth.onAuthStateChange((_event, nextSession) => {
      const nextUser = nextSession?.user ?? null;
      const userChanged = userRef.current?.id !== nextUser?.id;
      userRef.current = nextUser;
      setSession(nextSession);
      setUser(nextUser);

      window.setTimeout(() => {
        if (!active) return;
        if (!userChanged) {
          setLoading(false);
          return;
        }

        void loadProfile(nextUser).finally(() => {
          if (active) setLoading(false);
        });
      }, 0);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadProfile, supabase]);

  const sendMagicLink = useCallback(
    async (email: string) => {
      const normalizedEmail = email.trim().toLowerCase();

      if (!supabase) {
        setError("ACCOUNT SYSTEM NOT CONFIGURED");
        return false;
      }

      if (!emailPattern.test(normalizedEmail)) {
        setError("ENTER A VALID EMAIL ADDRESS.");
        return false;
      }

      setError(null);
      const redirectUrl = new URL("/auth/confirm", window.location.origin);

      const { error: signInError } = await supabase.auth.signInWithOtp({
        email: normalizedEmail,
        options: {
          emailRedirectTo: redirectUrl.toString(),
          shouldCreateUser: true,
        },
      });

      if (signInError) {
        setError(getFriendlyAuthError());
        return false;
      }

      return true;
    },
    [supabase],
  );

  const signInWithX = useCallback(
    async (next?: string) => {
      if (!supabase) {
        setError("ACCOUNT SYSTEM NOT CONFIGURED");
        return false;
      }

      setError(null);
      const redirectUrl = new URL("/auth/confirm", window.location.origin);
      // Come back to the page the player was on.
      redirectUrl.searchParams.set("next", next ?? `${window.location.pathname}${window.location.search}`);

      const { error: signInError } = await supabase.auth.signInWithOAuth({
        provider: "x",
        options: { redirectTo: redirectUrl.toString() },
      });

      if (signInError) {
        setError(getFriendlyAuthError());
        return false;
      }

      return true;
    },
    [supabase],
  );

  const signOut = useCallback(async () => {
    if (!supabase) return;

    setError(null);
    const { error: signOutError } = await supabase.auth.signOut();

    if (signOutError) {
      setError("WE COULDN'T LOG YOU OUT. PLEASE TRY AGAIN.");
      return;
    }

    userRef.current = null;
    setSession(null);
    setUser(null);
    setProfile(null);
  }, [supabase]);

  const refreshProfile = useCallback(async () => {
    await loadProfile(userRef.current);
  }, [loadProfile]);

  const updateProfile = useCallback(
    async (values: ProfileUpdate): Promise<ProfileUpdateResult> => {
      if (!supabase || !userRef.current) {
        return { success: false, message: "SIGN IN TO UPDATE YOUR PROFILE." };
      }

      const username = values.username?.trim().toLowerCase() ?? "";
      const displayName = values.display_name?.trim() ?? "";

      if (!usernamePattern.test(username)) {
        return {
          success: false,
          message: "USERNAME MUST BE 3–24 LETTERS, NUMBERS OR UNDERSCORES.",
        };
      }

      if (displayName.length < 2 || displayName.length > 40) {
        return {
          success: false,
          message: "DISPLAY NAME MUST BE 2–40 CHARACTERS.",
        };
      }

      const { data, error: updateError } = await supabase
        .from("profiles")
        .update({ display_name: displayName, username })
        .eq("user_id", userRef.current.id)
        .select("*")
        .single();

      if (updateError) {
        const duplicate =
          updateError.code === "23505" ||
          updateError.message.toLowerCase().includes("duplicate");

        return {
          success: false,
          message: duplicate
            ? "USERNAME TAKEN. CHOOSE ANOTHER MEMEGAMES NAME."
            : "WE COULDN'T SAVE YOUR PROFILE. PLEASE TRY AGAIN.",
        };
      }

      setProfile(data);
      setError(null);
      return { success: true };
    },
    [supabase],
  );

  const value = useMemo<AccountContextValue>(
    () => ({
      configured: Boolean(supabase),
      loading,
      user,
      session,
      profile,
      error,
      sendMagicLink,
      signInWithX,
      signOut,
      refreshProfile,
      updateProfile,
      clearError: () => setError(null),
    }),
    [
      error,
      loading,
      profile,
      refreshProfile,
      sendMagicLink,
      session,
      signInWithX,
      signOut,
      supabase,
      updateProfile,
      user,
    ],
  );

  return (
    <AccountContext.Provider value={value}>
      {children}
    </AccountContext.Provider>
  );
}

export function useAccount() {
  const context = useContext(AccountContext);

  if (!context) {
    throw new Error("useAccount must be used inside AccountProvider.");
  }

  return context;
}
