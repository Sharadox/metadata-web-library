import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { notFound } from "next/navigation";
import { branchAddress } from "@sharadox/metadata-web-library/branch-address";
import { securityText } from "@sharadox/metadata-web-library/security-text";
import { SHARE_IMAGE_SIZE } from "@sharadox/metadata-web-library/share-image";
import { isSocialImageName, SOCIAL_IMAGES } from "@sharadox/metadata-web-library/social-image";
import type {
  LocalizedShareImageOptions,
  PageShareImageOptions,
  RouteContext,
  SecurityTextRouteOptions,
  SocialImageRouteOptions,
} from "@sharadox/metadata-web-library/route/type";

const PLAIN_TEXT = "text/plain; charset=utf-8";

/*
 * Route handlers for the files every site serves. Next.js reads a route's segment settings (`dynamic`,
 * `dynamicParams`) from the route file itself, so those stay there; the handlers come from here:
 *
 *   export const dynamic = "force-static";
 *   export const { GET } = securityTextRoute({ contact: "mailto:security@example.com", url: SITE.url });
 */

/** A text file made by `text` (an llms.txt, for example). */
export function textRoute(text: () => string | Promise<string>, contentType = PLAIN_TEXT) {
  return { GET: async () => new Response(await text(), { headers: { "content-type": contentType } }) };
}

/** A file from the application's folder, as published in the repository (the LICENSE.md, for example). */
export function fileRoute(path: string, contentType = "text/markdown; charset=utf-8") {
  return textRoute(() => readFile(join(process.cwd(), path), "utf8"), contentType);
}

/** The `/.well-known/security.txt` (RFC 9116), renewed for a year with every build, at the branch's own address. */
export function securityTextRoute({ url, ...options }: SecurityTextRouteOptions) {
  return textRoute(() => securityText({ ...options, canonical: `${branchAddress(url)}/.well-known/security.txt` }));
}

/**
 * The images to post on social media, `/[locale]/social/[name]` (`/en/social/landscape.png`…): every name in
 * `SOCIAL_IMAGES` in every language, drawn at build time. Add `dynamic = "force-static"` and `dynamicParams = false`
 * in the route file.
 */
export function socialImageRoute<Locale extends string>({ locales, render }: SocialImageRouteOptions<Locale>) {
  return {
    generateStaticParams: () =>
      locales.staticParams().flatMap(({ locale }) => Object.keys(SOCIAL_IMAGES).map((name) => ({ locale, name }))),
    async GET(_request: Request, { params }: RouteContext<{ locale: string; name: string }>) {
      const { locale, name } = await params;
      if (!isSocialImageName(name)) notFound();
      return render({ locale: locale as Locale, name });
    },
  };
}

/** A dynamic segment of a page's address, `[project]`: its name. */
const DYNAMIC_SEGMENT = /^\[([^\]]+)\]$/;
/** A catch-all segment, `[...module]`, last in the address: its name. */
const CATCH_ALL_SEGMENT = /^\[\.\.\.([^\]]+)\]$/;

/** A segment's parameters: a part of the address each, a catch-all's every part left. */
type SegmentParameters = Record<string, string | string[]>;

/**
 * The parameters an address fills a segment's path with (`/portfolio/[project]` and `/portfolio/house` give
 * `{ project: "house" }`; `/documentation/[...module]` and `/documentation/component/logo` give
 * `{ module: ["component", "logo"] }`, at least one part), or undefined when it isn't one of its pages.
 */
function segmentParameters(path: string, address: string): SegmentParameters | undefined {
  const segments = path.split("/");
  const parts = address.split("/");
  const catchAll = CATCH_ALL_SEGMENT.exec(segments.at(-1)!)?.[1];
  if (catchAll ? parts.length < segments.length : parts.length !== segments.length) return undefined;
  const parameters: SegmentParameters = {};
  for (const [index, segment] of segments.entries()) {
    const name = DYNAMIC_SEGMENT.exec(segment)?.[1];
    if (catchAll && index === segments.length - 1) parameters[catchAll] = parts.slice(index);
    else if (name) parameters[name] = parts[index]!;
    else if (segment !== parts[index]) return undefined;
  }
  return parameters;
}

/** Whether two parameters are the same: a part, or every part of a catch-all. */
const sameParameter = (first: string | string[] | undefined, second: string | string[]) =>
  [first].flat().join("/") === [second].flat().join("/");

/**
 * A page's own share card, the Next.js way: everything one segment's `opengraph-image.tsx` exports (its size, type
 * and alt text, the languages and pages to draw at build time, and the image), so that Next.js names the card in the
 * page's `og:image` and `twitter:image` itself (Twitter takes the Open Graph card when the segment has no
 * `twitter-image`). Each language's card shows the page's title there; a segment with a dynamic part
 * (`/portfolio/[project]`, or a catch-all last, `/documentation/[...module]`) draws one card per page under it. Next.js takes one alt text per file: the page's title in
 * the default language unless `alt` is given (which a page without a title and a dynamic segment need). Pages and
 * languages the site doesn't have are not found. With Cache Components, pass a `render` that draws the card's bytes
 * in a `"use cache"` function with `cacheLife("max")`, or reading its fonts keeps the image from being prerendered.
 *
 * @example
 * // src/app/[locale]/privacy/opengraph-image.tsx
 * const card = pageShareImage({ locales: LOCALES, pages: sitePages, render: renderShareImage, path: "/privacy" });
 * export const { size, contentType, alt, generateStaticParams } = card;
 * export default card.image;
 * // src/app/[locale]/twitter-image.tsx, where a segment needs its own (the old /<locale>/twitter-image address)
 * export { size, contentType, alt, generateStaticParams, default } from "./opengraph-image";
 */
export function pageShareImage<Locale extends string>({
  locales,
  pages,
  path,
  alt,
  render,
}: PageShareImageOptions<Locale>) {
  const isLocale = (locale: string): locale is Locale =>
    locales.staticParams().some((parameters) => parameters.locale === locale);
  const isDynamic = path.split("/").some((segment) => DYNAMIC_SEGMENT.test(segment));
  const text =
    alt ?? (isDynamic ? undefined : pages(locales.defaultLocale as Locale).find((page) => page.path === path)?.title);
  if (text === undefined) throw new Error(`The share image of "${path}" needs an alt text`);
  return {
    size: SHARE_IMAGE_SIZE,
    contentType: "image/png" as const,
    alt: text,
    generateStaticParams: async () =>
      locales.staticParams().flatMap(({ locale }) =>
        pages(locale as Locale).flatMap((page) => {
          const parameters = segmentParameters(path, page.path);
          return parameters ? [{ locale, ...parameters }] : [];
        }),
      ),
    async image({ params }: RouteContext<{ locale: string } & SegmentParameters>) {
      const { locale, ...parameters } = await params;
      const page = isLocale(locale)
        ? pages(locale).find((candidate) => {
            const filled = segmentParameters(path, candidate.path);
            return filled && Object.entries(filled).every(([name, value]) => sameParameter(parameters[name], value));
          })
        : undefined;
      if (!page) notFound();
      return render({ ...page, locale: locale as Locale, ...SHARE_IMAGE_SIZE });
    },
  };
}

/**
 * A `[locale]/opengraph-image` or `twitter-image`: its size, type and alt text, one per language, and the image.
 *
 * @example
 * const share = localizedShareImage({ locales: LOCALES, alt: SITE.name, render: renderShareImage });
 * export const { size, contentType, alt, generateStaticParams } = share;
 * export default share.image;
 */
export function localizedShareImage<Locale extends string>({
  locales,
  alt,
  render,
}: LocalizedShareImageOptions<Locale>) {
  return {
    size: SHARE_IMAGE_SIZE,
    contentType: "image/png",
    alt,
    generateStaticParams: () => locales.staticParams(),
    image: async ({ params }: RouteContext<{ locale: string }>) =>
      render({ locale: (await params).locale as Locale, ...SHARE_IMAGE_SIZE }),
  };
}
