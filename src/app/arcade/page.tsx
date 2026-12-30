import type { Metadata } from "next";
import { Suspense } from "react";
import { ArcadeRoute } from "@/components/arcade/arcade-route";

export const metadata: Metadata = {
  title: "Arcade | MemeGames.wtf",
  description: "Discover, filter and play games from across the internet.",
};

export default function ArcadePage() {
  // The category in the address is read in the browser.
  return (
    <Suspense>
      <ArcadeRoute />
    </Suspense>
  );
}
