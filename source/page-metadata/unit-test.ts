import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { defineLocales } from "@sharadox/internationalization-web-library/locale";
import { pageMetadata } from "@sharadox/metadata-web-library/page-metadata";

const LOCALES = defineLocales({ locales: ["en", "pt"], defaultLocale: "en" });
const base = {
  name: "Sharadox",
  url: "https://sharadox.com",
  locales: LOCALES,
  title: "Sharadox · Simple",
  description: "Studio.",
};

// pageMetadata sets VERCEL_BRANCH_URL on a preview: stubbed, the next test finds it as it was.
beforeEach(() => {
  vi.stubEnv("VERCEL_BRANCH_URL", undefined);
});
afterEach(() => {
  vi.unstubAllEnvs();
});

describe("pageMetadata", () => {
  test("describes a localized home page completely", () => {
    const metadata = pageMetadata({ ...base, locale: "pt", keywords: ["brand"] });
    expect(metadata.metadataBase).toEqual(new URL("https://sharadox.com"));
    expect(metadata).toMatchObject({
      title: { default: "Sharadox · Simple", template: "%s · Sharadox" },
      description: "Studio.",
      applicationName: "Sharadox",
      publisher: "Sharadox",
      appleWebApp: { title: "Sharadox", statusBarStyle: "black-translucent" },
      keywords: ["brand"],
      alternates: { canonical: "/pt", languages: { en: "/en", pt: "/pt", "x-default": "/en" } },
      openGraph: { type: "website", url: "/pt", locale: "pt_PT", alternateLocale: ["en_US"], siteName: "Sharadox" },
      twitter: { card: "summary_large_image", title: "Sharadox · Simple" },
      robots: { index: true, follow: true },
      formatDetection: { telephone: false },
    });
  });

  test("handles sub-pages, a brand title template and pages kept out of search engines", () => {
    const metadata = pageMetadata({
      ...base,
      locale: "en",
      path: "/contact",
      titleTemplate: "%s · Sharadox",
      indexable: false,
    });
    expect(metadata.alternates).toEqual({
      canonical: "/en/contact",
      languages: { en: "/en/contact", pt: "/pt/contact", "x-default": "/en/contact" },
    });
    expect(metadata.title).toEqual({ default: "Sharadox · Simple", template: "%s · Sharadox" });
    expect(metadata.robots).toEqual({ index: false, follow: false });
    expect(metadata).not.toHaveProperty("keywords");
  });

  test("gives sub-pages the share card they would otherwise lose", () => {
    const metadata = pageMetadata({
      ...base,
      locale: "en",
      path: "/privacy",
      image: { path: "/en/opengraph-image", alt: "Sharadox" },
    });
    expect(metadata.openGraph).toMatchObject({
      images: [{ url: "/en/opengraph-image", width: 1200, height: 630, alt: "Sharadox" }],
    });
    expect(metadata.twitter).toMatchObject({ images: [{ url: "/en/opengraph-image", alt: "Sharadox" }] });
  });

  test("describes a static share card file, such as a brand library's, as fully as the generated ones", () => {
    const path = "/source/share-card/left-to-right/portuguese/index.png";
    const metadata = pageMetadata({ ...base, locale: "pt", image: { path, alt: "Sharadox" } });
    const card = { url: path, width: 1200, height: 630, alt: "Sharadox", type: "image/png" };
    expect(metadata.openGraph).toMatchObject({ images: [card] });
    expect(metadata.twitter).toMatchObject({ images: [card] });
    for (const [extension, type] of [
      ["jpg", "image/jpeg"],
      ["jpeg", "image/jpeg"],
      ["webp", "image/webp"],
    ])
      expect(
        pageMetadata({ ...base, locale: "en", image: { path: `/source/card.${extension}`, alt: "Sharadox" } })
          .openGraph,
      ).toMatchObject({ images: [{ type }] });
  });

  test("names no type for a share card address without a known extension", () => {
    const metadata = pageMetadata({ ...base, locale: "en", image: { path: "/en/opengraph-image", alt: "Sharadox" } });
    expect(metadata.openGraph?.images).toEqual([
      { url: "/en/opengraph-image", width: 1200, height: 630, alt: "Sharadox" },
    ]);
  });

  test("leaves a page's share cards to Next.js's file metadata (opengraph-image, twitter-image) by default", () => {
    const metadata = pageMetadata({ ...base, locale: "pt", path: "/privacy", title: "Privacidade" });
    // An images key, even an empty one, would hide the segment's opengraph-image and twitter-image files.
    expect(metadata.openGraph).not.toHaveProperty("images");
    expect(metadata.twitter).not.toHaveProperty("images");
  });

  test("bases every address on the branch's own domain on a preview", () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("VERCEL_GIT_COMMIT_REF", "development");
    const metadata = pageMetadata({ ...base, locale: "en" });
    expect(metadata.metadataBase).toEqual(new URL("https://development.sharadox.com"));
    expect(metadata.authors).toEqual([{ name: "Sharadox", url: "https://development.sharadox.com" }]);
  });

  test("has Next.js name the share card files on the branch's own domain on a preview, never its vercel.app one", () => {
    // Next.js names file metadata images on VERCEL_BRANCH_URL on a preview, whatever metadataBase says.
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("VERCEL_GIT_COMMIT_REF", "share-card.development");
    vi.stubEnv("VERCEL_BRANCH_URL", "sharadox-git-share-card-development-sharadox.vercel.app");
    pageMetadata({ ...base, locale: "en" });
    expect(process.env.VERCEL_BRANCH_URL).toBe("share-card.development.sharadox.com");
  });

  test("leaves Vercel's branch address alone outside previews", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("VERCEL_BRANCH_URL", "sharadox-git-index-sharadox.vercel.app");
    pageMetadata({ ...base, locale: "en" });
    expect(process.env.VERCEL_BRANCH_URL).toBe("sharadox-git-index-sharadox.vercel.app");
  });
});
