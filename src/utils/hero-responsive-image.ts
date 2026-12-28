import { getImage } from "astro:assets";
import type { ImageMetadata } from "astro";

/** Shared hero breakpoints for the rendered picture and its preload. */
export const HERO_WIDTHS = [640, 768, 960, 1280, 1600] as const;

const AVIF_QUALITY = 65;
const WEBP_QUALITY = 78;

type FormatSet = {
  srcset: string;
  /** Fallback URL for browsers that don't support responsive preload. */
  href: string;
};

export type HeroResponsiveImage = {
  avif: FormatSet;
  webp: FormatSet;
  width: number;
  height: number;
};

/** Generate responsive widths without duplicates or upscaling. */
function getHeroWidths(sourceWidth: number): number[] {
  const maxWidth = Math.min(sourceWidth, HERO_WIDTHS.at(-1)!);

  return [
    ...new Set([...HERO_WIDTHS.filter((width) => width < maxWidth), maxWidth]),
  ].sort((a, b) => a - b);
}

/** Generate a responsive srcset for a single format. */
async function buildFormat(
  src: ImageMetadata,
  widths: number[],
  format: "avif" | "webp",
  quality: number,
): Promise<FormatSet> {
  const images = await Promise.all(
    widths.map((width) =>
      getImage({
        src,
        width,
        format,
        quality,
      }),
    ),
  );

  return {
    srcset: images
      .map((image, index) => `${image.src} ${widths[index]}w`)
      .join(", "),
    href: images[0].src,
  };
}

/** Generate responsive hero image variants once for reuse in preload + picture. */
export async function buildHeroResponsiveImage(
  src: ImageMetadata,
): Promise<HeroResponsiveImage> {
  const widths = getHeroWidths(src.width);

  const [avif, webp] = await Promise.all([
    buildFormat(src, widths, "avif", AVIF_QUALITY),
    buildFormat(src, widths, "webp", WEBP_QUALITY),
  ]);

  return {
    avif,
    webp,
    width: src.width,
    height: src.height,
  };
}
