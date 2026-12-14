import type { ShareCardLocales, ShareCardRedirect } from "@sharadox/metadata-web-library/share-card/type";

/**
 * Where the share cards are served: one per page and language, `/source/share-card/<locale><path>/index.png`, drawn
 * by the site's `src/app/source/share-card/[locale]/[...path]/route.ts` (`shareCardRoute`).
 */
export const SHARE_CARD_FOLDER = "/source/share-card";

/** The file name every card ends in, after its page's address. */
const FILE = "index.png";

/**
 * The address of a page's share card, in a language: `pageMetadata` names it as the page's Open Graph and Twitter
 * image.
 *
 * @example
 * shareCardPath("pt", "/privacy"); // "/source/share-card/pt/privacy/index.png"
 * shareCardPath("en"); // "/source/share-card/en/index.png", the home page's
 */
export function shareCardPath(locale: string, path = ""): string {
  return `${SHARE_CARD_FOLDER}/${locale}${path}/${FILE}`;
}

/**
 * A page's address read back from its card's address segments after the locale (`["privacy", "index.png"]` →
 * `"/privacy"`), or undefined when they don't name a card.
 *
 * @example
 * shareCardPagePath(["index.png"]); // "" (the home page)
 */
export function shareCardPagePath(segments: readonly string[]): string | undefined {
  if (segments.at(-1) !== FILE) return undefined;
  return segments
    .slice(0, -1)
    .map((segment) => `/${segment}`)
    .join("");
}

/**
 * The redirects that lead the old one-card-per-language addresses (`/<locale>/opengraph-image` and `twitter-image`,
 * the files Next.js drew before every page had its own card) to the home page's card, temporarily, as every redirect.
 *
 * @example
 * // next.config.ts
 * redirects: async () => [...shareCardRedirects({ locales: LOCALES })],
 */
export function shareCardRedirects({ locales }: { locales: ShareCardLocales }): ShareCardRedirect[] {
  return locales.staticParams().flatMap(({ locale }) =>
    ["opengraph-image", "twitter-image"].map((file) => ({
      source: `/${locale}/${file}`,
      destination: shareCardPath(locale),
      permanent: false as const,
    })),
  );
}
