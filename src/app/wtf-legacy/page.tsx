import type { Metadata } from "next";
import { HallOfFame } from "@/components/legacy/hall-of-fame";

export const metadata: Metadata = {
  title: "$WTF Legacy | MemeGames.wtf",
  description: "The all-time most played MemeGames, ranked.",
};

export default function LegacyPage() {
  return <HallOfFame />;
}
