import type { BreadcrumbItem } from "./types";

export const homeCrumb: BreadcrumbItem = { name: "Home", href: "/" };

/** Builds a full trail from the pages below the homepage, ending with the current page. */
export function buildBreadcrumbs(trail: BreadcrumbItem[]): BreadcrumbItem[] {
  return [homeCrumb, ...trail];
}
