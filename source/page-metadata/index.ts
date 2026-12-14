import type { Metadata } from "next";
import { branchAddress } from "@sharadox/metadata-web-library/branch-address";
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
 * `development.<domain>` on development's preview). The share cards are Next.js's file metadata: each page segment's
 * `opengraph-image.tsx` (`pageShareImage`), which Next.js names itself; on a Vercel preview Next.js names those on
 * `VERCEL_BRANCH_URL`, the `*.vercel.app` address, whatever `metadataBase` says, so this points it at the branch's
 * own domain. `image` names another card instead (a static 1200×630 file under `/source/`), described fully (its
 * size, and its type from its extension).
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
  // Next.js names a segment's opengraph-image and twitter-image files on VERCEL_BRANCH_URL on a preview (its
  // vercel.app address), never on metadataBase: the branch's own domain instead, before Next.js reads it.
  if (process.env.VERCEL_ENV === "preview") process.env.VERCEL_BRANCH_URL = new URL(site).host;
  const givenType = image && IMAGE_TYPE[image.path.slice(image.path.lastIndexOf(".") + 1)];
  const givenImage = image && {
    url: image.path,
    width: 1200,
    height: 630,
    alt: image.alt,
    ...(givenType ? { type: givenType } : {}),
  };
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
      // No images key without one: even an empty one would hide the segment's opengraph-image file.
      ...(givenImage ? { images: [givenImage] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(givenImage ? { images: [givenImage] } : {}),
    },
    robots: indexable
      ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } }
      : { index: false, follow: false },
    formatDetection: { telephone: false },
  };
}
