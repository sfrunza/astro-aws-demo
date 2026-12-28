import type {
  BlogPosting,
  BreadcrumbList,
  DayOfWeek,
  FAQPage,
  MovingCompany,
  PostalAddress,
  Review,
  Service,
  WebPage,
  WebSite,
} from "schema-dts";

import { company } from "@/data/company";

import { absoluteUrl } from "./canonical";
import { siteDefaults } from "./metadata";
import type {
  BreadcrumbItem,
  Faq,
  JsonLdNode,
  PageType,
  ResolvedMetadata,
} from "./types";

/**
 * Optional local-business details. Anything left empty is omitted from the output,
 * so nothing is invented. Fill these in with the same values as your
 * Google Business Profile.
 */
const businessProfile = {
  /** Cities you move people in, e.g. ["Boston", "Cambridge", "Newton"]. */
  serviceAreas: [] as string[],
  /** Profiles that prove it's the same business: GBP, Facebook, Instagram, Yelp, BBB... */
  sameAs: [] as string[],
  /** e.g. "$$" */
  priceRange: undefined as string | undefined,
  /** Google Maps link of the main location. */
  hasMap: undefined as string | undefined,
  /** Licence numbers, e.g. [{ id: "USDOT", value: "1234567" }]. */
  identifiers: [] as { id: string; value: string }[],
  /** Each entry: days, opens, closes ("08:00" format). */
  hours: [] as { days: DayOfWeek[]; opens: string; closes: string }[],
};

/** Always ends with a single "/" so `#fragment` ids are stable. */
const base = (siteUrl: string) => siteUrl.replace(/\/*$/, "/");

const organizationId = (siteUrl: string) => `${base(siteUrl)}#organization`;
const websiteId = (siteUrl: string) => `${base(siteUrl)}#website`;

const slug = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

/** "(508) 315-9458" -> "+15083159458" */
function toE164(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  return phone.replace(/[^\d+]/g, "");
}

const nonEmpty = <T>(list: T[]) => (list.length ? list : undefined);

type Address = (typeof company.addresses)[number];

const postalAddress = (address: Address): PostalAddress => ({
  "@type": "PostalAddress",
  streetAddress: address.address,
  addressLocality: address.city,
  addressRegion: address.state,
  postalCode: address.zip,
  addressCountry: address.country,
});

/**
 * The business itself. Referenced by `@id` from the other nodes.
 *
 * The first address in `company.addresses` is the primary one. When there is more
 * than one, each location is also listed as its own node under `department`.
 */
export function organizationSchema(siteUrl: string): MovingCompany {
  const root = base(siteUrl);
  const telephone = toE164(company.phone);
  const [primary, ...others] = company.addresses;

  const locations: MovingCompany[] | undefined =
    others.length > 0
      ? company.addresses.map((address): MovingCompany => ({
          "@type": "MovingCompany",
          "@id": `${root}#location-${slug(address.city)}`,
          name: `${company.name} – ${address.city}`,
          url: root,
          telephone,
          image: absoluteUrl(siteDefaults.image.src, siteUrl),
          address: postalAddress(address),
          parentOrganization: { "@id": organizationId(siteUrl) },
        }))
      : undefined;

  return {
    "@type": "MovingCompany",
    "@id": organizationId(siteUrl),
    name: company.name,
    url: root,
    logo: absoluteUrl(siteDefaults.logo, siteUrl),
    image: absoluteUrl(siteDefaults.image.src, siteUrl),
    telephone,
    email: company.email,
    address: primary && postalAddress(primary),
    department: locations,
    areaServed: nonEmpty(
      businessProfile.serviceAreas.map((name) => ({
        "@type": "City" as const,
        name,
        containedInPlace: {
          "@type": "State" as const,
          name: primary?.state ?? "MA",
        },
      })),
    ),
    openingHoursSpecification: nonEmpty(
      businessProfile.hours.map((entry) => ({
        "@type": "OpeningHoursSpecification" as const,
        dayOfWeek: entry.days,
        opens: entry.opens,
        closes: entry.closes,
      })),
    ),
    identifier: nonEmpty(
      businessProfile.identifiers.map((item) => ({
        "@type": "PropertyValue" as const,
        propertyID: item.id,
        value: item.value,
      })),
    ),
    sameAs: nonEmpty(businessProfile.sameAs),
    priceRange: businessProfile.priceRange,
    hasMap: businessProfile.hasMap,
  };
}

export function websiteSchema(siteUrl: string): WebSite {
  return {
    "@type": "WebSite",
    "@id": websiteId(siteUrl),
    url: base(siteUrl),
    name: siteDefaults.name,
    inLanguage: siteDefaults.language,
    publisher: { "@id": organizationId(siteUrl) },
  };
}

/** `type` picks a more specific page type (About, Contact, listing pages). */
export function webPageSchema(
  meta: ResolvedMetadata,
  siteUrl: string,
  type: PageType = "WebPage",
): JsonLdNode {
  const page = {
    "@id": `${meta.canonical}#webpage`,
    url: meta.canonical,
    name: meta.title,
    description: meta.description,
    inLanguage: siteDefaults.language,
    isPartOf: { "@id": websiteId(siteUrl) },
    about: { "@id": organizationId(siteUrl) },
  };

  switch (type) {
    case "AboutPage":
      return { "@type": "AboutPage", ...page };
    case "ContactPage":
      return { "@type": "ContactPage", ...page };
    case "CollectionPage":
      return { "@type": "CollectionPage", ...page };
    default:
      return { "@type": "WebPage", ...page } satisfies WebPage;
  }
}

export function breadcrumbSchema(
  items: BreadcrumbItem[],
  siteUrl: string,
): BreadcrumbList {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem" as const,
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.href, siteUrl),
    })),
  };
}

export function blogPostingSchema(
  post: {
    title: string;
    description?: string;
    /** Site-relative path of the post. */
    href: string;
    pubDate: Date;
    updatedDate?: Date;
    /** Site-relative path or absolute URL. Defaults to the site-wide share image. */
    image?: string;
  },
  siteUrl: string,
): BlogPosting {
  const url = absoluteUrl(post.href, siteUrl);

  return {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title,
    description: post.description,
    url,
    datePublished: post.pubDate.toISOString(),
    dateModified: (post.updatedDate ?? post.pubDate).toISOString(),
    inLanguage: siteDefaults.language,
    image: absoluteUrl(post.image ?? siteDefaults.image.src, siteUrl),
    mainEntityOfPage: { "@id": `${url}#webpage` },
    author: { "@id": organizationId(siteUrl) },
    publisher: { "@id": organizationId(siteUrl) },
  };
}

/** A service the company provides, optionally scoped to the city it is offered in. */
export function serviceSchema(
  service: {
    name: string;
    description?: string;
    /** Site-relative path of the page describing the service. */
    href: string;
    areaServed?: { city: string; state: string };
  },
  siteUrl: string,
): Service {
  const url = absoluteUrl(service.href, siteUrl);

  return {
    "@type": "Service",
    "@id": `${url}#service`,
    name: service.name,
    serviceType: service.name,
    description: service.description,
    url,
    provider: { "@id": organizationId(siteUrl) },
    areaServed: service.areaServed && {
      "@type": "City" as const,
      name: service.areaServed.city,
      containedInPlace: {
        "@type": "State" as const,
        name: service.areaServed.state,
      },
    },
  };
}

/** Only emit this on pages where the same questions and answers are visible to visitors. */
export function faqSchema(faqs: Faq[]): FAQPage {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question" as const,
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer" as const,
        text: faq.answer,
      },
    })),
  };
}

/**
 * A real customer review that is visible on the page. Google does not show stars
 * for reviews of your own business, so this is context only.
 */
export function reviewSchema(
  review: { author: string; body: string; rating: number; date?: Date },
  siteUrl: string,
): Review {
  return {
    "@type": "Review",
    itemReviewed: { "@id": organizationId(siteUrl) },
    author: { "@type": "Person", name: review.author },
    reviewRating: {
      "@type": "Rating",
      ratingValue: review.rating,
      bestRating: 5,
    },
    reviewBody: review.body,
    datePublished: review.date?.toISOString(),
  };
}

/**
 * Serializes one node, or several as a `@graph`, for a `<script type="application/ld+json">`.
 * `<`, `>` and `&` are written as unicode escapes, which are valid JSON, so the text
 * can never end the script element early or be HTML-escaped on the way out.
 */
export function serializeJsonLd(schema: JsonLdNode | JsonLdNode[]): string {
  const document = Array.isArray(schema)
    ? { "@context": "https://schema.org", "@graph": schema }
    : { "@context": "https://schema.org", ...(schema as object) };

  return JSON.stringify(document)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}
