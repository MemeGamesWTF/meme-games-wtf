"use client";

import type { EmailOtpType } from "@supabase/supabase-js";
import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

/** Where sign-in links land. Finishes the sign-in, then goes on to the page asked for. */
export default function ConfirmPage() {
  useEffect(() => {
    async function confirm() {
      const url = new URL(window.location.href);
      const next = url.searchParams.get("next");
      const target = new URL(next?.startsWith("/") && !next.startsWith("//") ? next : "/profile", url.origin);
      const supabase = createClient();
      const tokenHash = url.searchParams.get("token_hash");
      const type = url.searchParams.get("type") as EmailOtpType | null;
      let failed = !supabase;

      if (supabase && tokenHash && type) {
        failed = Boolean((await supabase.auth.verifyOtp({ token_hash: tokenHash, type })).error);
      } else if (supabase) {
        // The client exchanges a ?code= link by itself while starting up.
        failed = !(await supabase.auth.getSession()).data.session;
      }

      if (failed) target.searchParams.set("auth", supabase ? "error" : "not-configured");
      window.location.replace(target.origin === url.origin ? target : "/profile");
    }
    void confirm();
  }, []);

  return <p className="p-12 text-center text-foreground-muted" role="status">Signing you in...</p>;
}
