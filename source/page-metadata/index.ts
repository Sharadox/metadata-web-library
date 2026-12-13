import type { Metadata } from "next";
import { branchAddress } from "@sharadox/metadata-web-library/branch-address";
import { SEPARATOR } from "@sharadox/web-library/text/separator";
import type { PageMetadataOptions } from "@sharadox/metadata-web-library/page-metadata/type";

/**
 * Everything search engines and share cards need for a localized page, as a Next.js `Metadata` object: title and
 * template, description, canonical address and hreflang alternates, Open Graph (with the locale and its
 * alternatives), a large-image Twitter card and robots rules. Every address is the branch's own (`branchAddress`:
 * `development.<domain>` on development's preview), and the share cards are named here, so Next.js never puts a
 * preview's `*.vercel.app` address in them: by default the `[locale]/opengraph-image` and `twitter-image` files
 * (`localizedShareImage`).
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
  const shareImage = (file: string) => ({
    url: locales.localePath(locale, `/${file}`),
    width: 1200,
    height: 630,
    alt: name,
    type: "image/png",
  });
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
      images: [image ? { url: image.path, width: 1200, height: 630, alt: image.alt } : shareImage("opengraph-image")],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image ? { url: image.path, alt: image.alt } : shareImage("twitter-image")],
    },
    robots: indexable
      ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } }
      : { index: false, follow: false },
    formatDetection: { telephone: false },
  };
}
