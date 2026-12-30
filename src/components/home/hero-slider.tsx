"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { GameArt } from "@/components/games/game-card";
import { AppIcon } from "@/components/ui/app-icon";
import { Button, ButtonLink } from "@/components/ui/button";
import type { Game } from "@/data/games";

export function HeroSlider({ games }: { games: Game[] }) {
  // Slide 0 is the "Play the Internet" banner; the featured games follow it.
  const [index, setIndex] = useState(0);
  const slides = games.length + 1;
  const game = index > 0 ? games[index - 1] : undefined;
  const labels = ["Play the Internet", ...games.map((item) => item.title)];

  function step(direction: -1 | 1) {
    setIndex((current) => (current + direction + slides) % slides);
  }

  return (
    <section aria-label="Featured games" className="relative isolate overflow-hidden rounded-[var(--radius-feature)] border border-primary/45 bg-[#150240] text-white">
      <div className={`relative flex flex-col sm:aspect-[16/9] sm:min-h-[22rem] sm:justify-end ${game ? "min-h-[28rem] justify-end" : "min-h-[28rem]"}`}>
        {game ? (
          <>
            <div className="absolute inset-0 -z-20"><GameArt key={game.id} game={game} wide label="" className="h-full w-full" /></div>
            {/* Darkens the left side so the text stays readable over any thumbnail. */}
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10"
              style={{ backgroundImage: "linear-gradient(90deg, rgba(5,8,20,0.94) 0%, rgba(5,8,20,0.82) 34%, rgba(5,8,20,0.3) 58%, rgba(5,8,20,0) 78%), linear-gradient(0deg, rgba(5,8,20,0.75) 0%, rgba(5,8,20,0) 40%)" }}
            />
            <Link href={`/games/${game.slug}`} aria-label={`Play ${game.title}`} tabIndex={-1} className="absolute inset-0 -z-[5]" />
          </>
        ) : (
          /* The art is dark on the left, so the text sits there. On phones the art goes on top. */
          <div className="relative h-60 shrink-0 sm:absolute sm:inset-0 sm:-z-20 sm:h-auto">
            <Image src="/hero-internet.webp" alt="" fill priority sizes="(min-width: 640px) 1100px, 160vw" className="object-cover object-right" />
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#150240] to-transparent sm:hidden" />
          </div>
        )}

        <div className={`relative p-5 pb-16 sm:p-8 sm:pb-16 ${game ? "" : "sm:flex sm:h-full sm:max-w-[44%] sm:flex-col sm:justify-center"}`}>
          <p className="text-4xl font-semibold leading-[0.95] tracking-[-0.03em] sm:text-5xl">
            Play the <span className="text-[#c77dff]">Internet.</span>
          </p>
          <p className="mt-3 text-sm font-semibold text-white/80">{game ? game.title : <>The internet happens.<br />We turn it into games.</>}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {game ? <ButtonLink href={`/games/${game.slug}`} size="lg">Play Now</ButtonLink> : <ButtonLink href="/arcade" size="lg">Play Now</ButtonLink>}
            {game ? <ButtonLink href="/arcade" size="lg" variant="outline" className="bg-black/30 text-white backdrop-blur-sm">Explore Games</ButtonLink> : null}
          </div>
        </div>
      </div>

      {slides > 1 ? (
        <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-3 sm:justify-start sm:px-8">
          <Button variant="ghost" size="sm" className="size-9 bg-black/40 px-0 text-white" aria-label="Previous slide" onClick={() => step(-1)}><AppIcon name="chevron-left" size={18} /></Button>
          <div className="flex gap-1.5">
            {labels.map((label, position) => (
              <button key={`${position}-${label}`} type="button" aria-label={`Show ${label}`} aria-current={position === index} onClick={() => setIndex(position)} className={`h-2 rounded-full transition-colors ${position === index ? "w-6 bg-primary" : "w-2 bg-white/40"}`} />
            ))}
          </div>
          <Button variant="ghost" size="sm" className="size-9 bg-black/40 px-0 text-white" aria-label="Next slide" onClick={() => step(1)}><AppIcon name="chevron-right" size={18} /></Button>
        </div>
      ) : null}
    </section>
  );
}
