import type { SecurityTextOptions } from "@sharadox/metadata-web-library/security-text/type";
import type { ShareCardPage } from "@sharadox/metadata-web-library/share-card/type";
import type { SocialImageName } from "@sharadox/metadata-web-library/social-image";

/** A site's languages, as `defineLocales` gives them. */
export interface RouteLocales {
  staticParams(): { locale: string }[];
}

/** A route's parameters, as Next.js passes them. */
export type RouteContext<Parameters> = { params: Promise<Parameters> };

export interface SecurityTextRouteOptions extends Omit<SecurityTextOptions, "canonical"> {
  /** The site's address, for example "https://example.com": the file's own address is built from it. */
  url: string;
}

export interface SocialImageRouteOptions<Locale extends string> {
  locales: RouteLocales;
  /** Draws one social image in one language. */
  render(options: { locale: Locale; name: SocialImageName }): Response | Promise<Response>;
}

export interface LocalizedShareImageOptions<Locale extends string> {
  locales: RouteLocales;
  /** What the image shows, for those who can't see it. */
  alt: string;
  /** Draws the share image in one language at the given size. */
  render(options: { locale: Locale; width: number; height: number }): Response | Promise<Response>;
}

export interface PageShareImageOptions<Locale extends string> {
  /** The site's languages, as `defineLocales` gives them; the alt text is in the default one. */
  locales: RouteLocales & { defaultLocale: string };
  /** Every page of the site in a language, with its title there (`sitePages`). */
  pages(locale: Locale): readonly ShareCardPage[];
  /**
   * The segment's address after the locale, as its folder names it: "/privacy", "" for the home page, and with its
   * dynamic segments in brackets, "/portfolio/[project]", for one card per page under it.
   */
  path: string;
  /**
   * What the card shows, for those who can't see it. Next.js takes one alt text per file, for every language and
   * every page under a dynamic segment: by default the page's title in the default language; required for a page
   * without a title (the home page) and for a dynamic segment.
   */
  alt?: string;
  /** Draws one page's card in one language at the given size; a page without a title gets the brand's own card. */
  render(options: ShareCardPage & { locale: Locale; width: number; height: number }): Response | Promise<Response>;
}
