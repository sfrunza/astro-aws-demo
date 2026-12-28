import { company } from '@/data/company';

import { absoluteUrl, getCanonicalUrl, getSiteUrl } from './canonical';
import type { PageContext, ResolvedMetadata, SeoProps } from './types';

export const siteDefaults = {
  name: company.name,
  titleBrand: 'Astro AWS Demo',
  titleSeparator: ' | ',
  /** Open Graph locale. */
  locale: 'en_US',
  /** BCP 47 language tag, used in structured data. */
  language: 'en-US',
  logo: '/logo.png',
  image: {
    src: '/og-image.jpg',
    alt: company.name,
    width: 1200,
    height: 630,
  },
} as const;

function formatTitle(title: string, useTemplate: boolean): string {
  if (!useTemplate || title.includes(siteDefaults.titleBrand)) return title;
  return `${title}${siteDefaults.titleSeparator}${siteDefaults.titleBrand}`;
}

/** Applies site defaults to a page's SEO props and makes every URL absolute. */
export function resolveMetadata(
  props: SeoProps,
  context: PageContext,
): ResolvedMetadata {
  const siteUrl = getSiteUrl(context);
  const image = props.image ?? siteDefaults.image;

  return {
    title: formatTitle(props.title, props.titleTemplate ?? true),
    description: props.description,
    canonical: props.canonical
      ? absoluteUrl(props.canonical, siteUrl)
      : getCanonicalUrl(context.url.pathname, siteUrl),
    robots: props.noindex
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large',
    type: props.type ?? 'website',
    publishedTime: props.publishedTime?.toISOString(),
    modifiedTime: props.modifiedTime?.toISOString(),
    siteName: siteDefaults.name,
    locale: siteDefaults.locale,
    image: {
      ...image,
      src: absoluteUrl(image.src, siteUrl),
      alt: image.alt ?? props.title,
    },
  };
}
