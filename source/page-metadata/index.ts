import type { Metadata } from "next";
import { branchAddress } from "@sharadox/metadata-web-library/branch-address";
import { shareCardPath } from "@sharadox/metadata-web-library/share-card";
import { SEPARATOR } from "@sharadox/web-library/text/separator";
import type { PageMetadataOptions } from "@sharadox/metadata-web-library/page-metadata/type";

/** The media type of a share card file, from its extension; an address without one (a generated card) names none. */
const IMAGE_TYPE: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
};

/**
 * Everything search engines and share cards need for a localized page, as a Next.js `Metadata` object: title and
 * template, description, canonical address and hreflang alternates, Open Graph (with the locale and its
 * alternatives), a large-image Twitter card and robots rules. Every address is the branch's own (`branchAddress`:
 * `development.<domain>` on development's preview), and the share cards are named here, so Next.js never puts a
 * preview's `*.vercel.app` address in them: by default the page's own card, with its title, in its language
 * (`/source/share-card/<locale><path>/index.png`, drawn by `shareCardRoute`), or the card the page names (`image`),
 * such as a static 1200×630 file under `/source/`, described as fully (its size, and its type from its extension).
 *
 * @example
 * export async function generateMetadata({ params }) {
 *   const { locale } = await params;
 *   return pageMetadata({ name: "Sharadox", url: "https://sharadox.com", locales: LOCALES, locale,
 *     title: "Sharadox · Technologies that simplify the world", description: "…" });
 * }
 */
export function pageMetadata<Locale extends string>({
  name,
  url,
  locales,
  locale,
  title,
  description,
  path = "",
  titleTemplate = `%s ${SEPARATOR} ${name}`,
  keywords,
  indexable = true,
  image,
}: PageMetadataOptions<Locale>): Metadata {
  const address = locales.localePath(locale, path);
  const site = branchAddress(url);
  const givenType = image && IMAGE_TYPE[image.path.slice(image.path.lastIndexOf(".") + 1)];
  const givenImage = image && {
    url: image.path,
    width: 1200,
    height: 630,
    alt: image.alt,
    ...(givenType ? { type: givenType } : {}),
  };
  // The page's own card (shareCardRoute draws it), its alt text the page's title, which it shows.
  const pageCard = { url: shareCardPath(locale, path), width: 1200, height: 630, alt: title, type: "image/png" };
  return {
    metadataBase: new URL(site),
    title: { default: title, template: titleTemplate },
    description,
    applicationName: name,
    authors: [{ name, url: site }],
    creator: name,
    publisher: name,
    // The name under the icon when the site is added to an iPhone's home screen.
    appleWebApp: { title: name, statusBarStyle: "black-translucent" },
    ...(keywords ? { keywords: [...keywords] } : {}),
    alternates: { canonical: address, languages: locales.alternates(path) },
    openGraph: {
      type: "website",
      url: address,
      siteName: name,
      title,
      description,
      locale: locales.openGraphLocale(locale),
      alternateLocale: locales.locales
        .filter((other) => other !== locale)
        .map((other) => locales.openGraphLocale(other)),
      images: [givenImage ?? pageCard],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [givenImage ?? pageCard],
    },
    robots: indexable
      ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } }
      : { index: false, follow: false },
    formatDetection: { telephone: false },
  };
}
