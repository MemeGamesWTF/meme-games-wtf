/** Pages shown in the menus and links with a lock until they have real content. */
const lockedRoutes = new Set(["/triathlon", "/mega-battle", "/memeland", "/sponsor-games", "/leaderboard", "/live", "/season", "/create", "/launchpad", "/about", "/roadmap", "/shop", "/partner"]);

export function isLockedRoute(href: string) {
  return lockedRoutes.has(href);
}

/** True for a locked page and anything under it, e.g. /season/teams. */
export function isLockedPath(pathname: string) {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return [...lockedRoutes].some((route) => path === route || path.startsWith(`${route}/`));
}
