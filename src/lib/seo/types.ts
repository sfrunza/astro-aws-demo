import type {
  BlogPosting,
  BreadcrumbList,
  CollectionPage,
  ContactPage,
  AboutPage,
  FAQPage,
  MovingCompany,
  Review,
  Service,
  WebPage,
  WebSite,
} from "schema-dts";

export type JsonLdNode =
  | MovingCompany
  | WebSite
  | WebPage
  | AboutPage
  | ContactPage
  | CollectionPage
  | BreadcrumbList
  | BlogPosting
  | Service
  | FAQPage
  | Review;

// add:
export type PageType =
  "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";

export interface SeoImage {
  /** Site-relative path (`/og-image.jpg`) or absolute URL. */
  src: string;
  alt?: string;
  width?: number;
  height?: number;
}

/** SEO props a page passes down through its layout. */
export interface SeoProps {
  title: string;
  titleTemplate?: boolean;
  description?: string;
  /** Overrides the canonical URL derived from the current route. Path or absolute URL. */
  canonical?: string;
  /** Social share image. Defaults to the site-wide Open Graph image. */
  image?: SeoImage;
  type?: "website" | "article";
  /** Publication date, for `type: 'article'`. */
  publishedTime?: Date;
  /** Last update, for `type: 'article'`. */
  modifiedTime?: Date;
  /** Keeps the page out of search indexes. */
  noindex?: boolean;
  /** Page-specific JSON-LD nodes, added to the site-wide graph. */
  schema?: JsonLdNode[];
}

/** The URL of the page being rendered and the configured `site`, i.e. `Astro.url` and `Astro.site`. */
export interface PageContext {
  url: URL;
  site?: URL;
}

/** `SeoProps` with defaults applied and every URL made absolute. */
export interface ResolvedMetadata {
  title: string;
  description?: string;
  canonical: string;
  robots: string;
  type: "website" | "article";
  /** ISO 8601 */
  publishedTime?: string;
  /** ISO 8601 */
  modifiedTime?: string;
  siteName: string;
  locale: string;
  image: SeoImage & { alt: string };
}

export interface BreadcrumbItem {
  name: string;
  /** Site-relative path, e.g. `/boston-movers`. */
  href: string;
}

export interface Faq {
  question: string;
  answer: string;
}
