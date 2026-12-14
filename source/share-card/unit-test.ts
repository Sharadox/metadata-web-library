import { expect, test } from "vitest";
import {
  SHARE_CARD_FOLDER,
  shareCardPagePath,
  shareCardPath,
  shareCardRedirects,
} from "@sharadox/metadata-web-library/share-card";

const locales = { staticParams: () => [{ locale: "en" }, { locale: "pt" }] };

test("names each page's card by its language and address, under /source/share-card", () => {
  expect(SHARE_CARD_FOLDER).toBe("/source/share-card");
  expect(shareCardPath("en")).toBe("/source/share-card/en/index.png");
  expect(shareCardPath("pt", "")).toBe("/source/share-card/pt/index.png");
  expect(shareCardPath("pt", "/portfolio/luis-pires-decor")).toBe(
    "/source/share-card/pt/portfolio/luis-pires-decor/index.png",
  );
});

test("reads a page's address back from its card's segments, and refuses anything else", () => {
  expect(shareCardPagePath(["index.png"])).toBe("");
  expect(shareCardPagePath(["portfolio", "luis-pires-decor", "index.png"])).toBe("/portfolio/luis-pires-decor");
  expect(shareCardPagePath([])).toBeUndefined();
  expect(shareCardPagePath(["privacy"])).toBeUndefined();
  expect(shareCardPagePath(["privacy", "index.jpg"])).toBeUndefined();
});

test("leads the old one-card-per-language addresses to the home page's card, temporarily", () => {
  expect(shareCardRedirects({ locales })).toEqual([
    { source: "/en/opengraph-image", destination: "/source/share-card/en/index.png", permanent: false },
    { source: "/en/twitter-image", destination: "/source/share-card/en/index.png", permanent: false },
    { source: "/pt/opengraph-image", destination: "/source/share-card/pt/index.png", permanent: false },
    { source: "/pt/twitter-image", destination: "/source/share-card/pt/index.png", permanent: false },
  ]);
});
