import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { LockIcon } from "@/components/ui/lock-icon";
import { isLockedRoute } from "@/lib/locked-routes";

const links = [
  { label: "Play", href: "/arcade" },
  { label: "Compete", href: "/leaderboard" },
  { label: "Build", href: "/create" },
];

export function FinalCta() {
  return (
    <section aria-labelledby="final-cta-title" className="relative isolate overflow-hidden rounded-[var(--radius-feature)] border border-[#b84dff]/45 bg-[#16033e] text-white">
      {/* The art is dark on the left, so the text sits there. On phones the art goes on top. */}
      <div className="relative aspect-[4/3] sm:absolute sm:inset-0 sm:-z-10 sm:aspect-auto">
        <Image src="/cta-portal.webp" alt="" fill sizes="(min-width: 640px) 1100px, 200vw" className="object-cover object-right" />
        <div className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-[#16033e] to-transparent sm:hidden" aria-hidden="true" />
      </div>

      <div className="flex flex-col items-start gap-4 p-5 pt-2 sm:min-h-[18rem] sm:max-w-[58%] sm:justify-center sm:p-8 lg:max-w-[55%]">
        <h2 id="final-cta-title" className="text-2xl font-semibold leading-tight tracking-tight">
          More games. More memes.<br />A more fun internet.
        </h2>
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold text-[#cdbef7]">
          {links.map((link) => (
            <li key={link.label}>
              {isLockedRoute(link.href) ? (
                <span aria-disabled="true" title="Coming soon" className="nav-locked inline-flex items-center gap-1.5">
                  {link.label} <LockIcon />
                </span>
              ) : (
                <Link href={link.href} className="hover:text-white">{link.label}</Link>
              )}
            </li>
          ))}
          <li className="opacity-70">Earn (soon)</li>
        </ul>
        <ButtonLink href="/arcade" size="lg" className="w-full sm:w-auto">Start Playing Now</ButtonLink>
      </div>
    </section>
  );
}
