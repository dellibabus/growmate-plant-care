import type { Href, SitemapType } from "expo-router";

export function findOnboardingEntry(route: SitemapType | null): Href | undefined {
  if (!route) return undefined;

  const { href } = route;
  if (typeof href === "string" && !route.isInternal && !route.isGenerated &&
    !/(^|\/)_layout\./.test(route.contextKey)) {
    const pathname = href.split("/").filter((segment) => !segment.startsWith("(")).join("/");
    if (pathname === "/onboarding") return href;
  }

  for (const child of route.children) {
    const entry = findOnboardingEntry(child);
    if (entry) return entry;
  }

  return undefined;
}
