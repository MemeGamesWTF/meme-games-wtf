"use client";

import { useSearchParams } from "next/navigation";
import { ArcadeBrowser } from "@/components/arcade/arcade-browser";

export function ArcadeRoute() {
  const category = useSearchParams().get("category") ?? undefined;
  return <ArcadeBrowser key={category ?? "all"} initialCategory={category} />;
}
