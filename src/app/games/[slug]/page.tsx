import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GameDetail } from "@/components/games/game-detail";
import { LegacyGameDetail } from "@/components/games/legacy-game-detail";
import { allGames } from "@/data/games";
import { getCatalog } from "@/lib/catalog";

type GamePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const catalog = await getCatalog();
  return catalog.games.map((game) => ({ slug: game.slug }));
}

export async function generateMetadata({ params }: GamePageProps): Promise<Metadata> {
  const { slug } = await params;
  const catalog = await getCatalog();
  const game = catalog.games.find((item) => item.slug === slug)
    ?? allGames.find((item) => item.slug === slug);

  if (!game) {
    return { title: "Game Not Found | MemeGames.wtf" };
  }

  return {
    title: `${game.title} | MemeGames.wtf`,
    description: game.description,
  };
}

export default async function GamePage({ params }: GamePageProps) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const liveGame = catalog.games.find((item) => item.slug === slug);

  if (liveGame) {
    const others = catalog.games.filter((item) => item.slug !== liveGame.slug && item.legacy?.url);
    return <LegacyGameDetail key={liveGame.slug} game={liveGame} relatedGames={others.slice(0, 6)} />;
  }

  // Built-in games, shown only when the database is unreachable at build time.
  const game = allGames.find((item) => item.slug === slug);

  if (!game) {
    notFound();
  }

  const relatedGames = allGames
    .filter(
      (item) =>
        item.slug !== game.slug &&
        (item.category === game.category || item.accent === game.accent),
    )
    .concat(allGames.filter((item) => item.slug !== game.slug))
    .filter(
      (item, index, collection) =>
        collection.findIndex((candidate) => candidate.slug === item.slug) === index,
    )
    .slice(0, 6);

  return <GameDetail game={game} relatedGames={relatedGames} />;
}
