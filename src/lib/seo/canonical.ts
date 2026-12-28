import type { PageContext } from "./types";

/** The site origin with a trailing slash. Falls back to the request origin when `site` is not configured. */
export function getSiteUrl({ url, site }: PageContext): string {
  return (site ?? new URL(url.origin)).href;
}

/** Resolves a site-relative path against the site URL. Absolute URLs are returned unchanged. */
export function absoluteUrl(path: string, siteUrl: string): string {
  return new URL(path, siteUrl).href;
}

/**
 * Maps a route pathname to the path the page is served from.
 *
 * With `build.format: 'file'`, `Astro.url.pathname` is `/boston-movers.html` during the build,
 * while the page is linked as `/boston-movers`; `trailingSlash: 'never'` rules out `/boston-movers/`.
 */
export function normalizePathname(pathname: string): string {
  const path = pathname
    .replace(/\.html$/, "")
    .replace(/\/index$/, "/")
    .replace(/\/+$/, "");

  return path || "/";
}

export function getCanonicalUrl(pathname: string, siteUrl: string): string {
  return absoluteUrl(normalizePathname(pathname), siteUrl);
}
