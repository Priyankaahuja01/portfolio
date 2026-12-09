/**
 * Routes that render full-screen: the global identity rail and its left
 * padding are suppressed so the case study takes over the whole viewport
 * (its own sticky sidebar + "Back to work" return it to the site).
 */
const IMMERSIVE_PREFIXES = ["/work/greenstand-trust"];

export function isImmersiveRoute(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return IMMERSIVE_PREFIXES.some((p) => pathname.startsWith(p));
}
