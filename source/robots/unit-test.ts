import { expect, test, vi } from "vitest";
import { robots } from "@sharadox/metadata-web-library/robots";

test("allows everything with the sitemap when indexable", () => {
  expect(robots({ url: "https://sharadox.com", indexable: true })).toEqual({
    rules: { userAgent: "*", allow: "/" },
    sitemap: "https://sharadox.com/sitemap.xml",
    host: "https://sharadox.com",
  });
});

test("disallows everything otherwise", () => {
  expect(robots({ url: "https://example.com", indexable: false })).toEqual({
    rules: { userAgent: "*", disallow: "/" },
  });
});

test("names the branch's own sitemap and host on a preview", () => {
  vi.stubEnv("VERCEL_ENV", "preview");
  vi.stubEnv("VERCEL_GIT_COMMIT_REF", "share-address.development");
  expect(robots({ url: "https://sharadox.com", indexable: true })).toMatchObject({
    sitemap: "https://share-address.development.sharadox.com/sitemap.xml",
    host: "https://share-address.development.sharadox.com",
  });
  vi.unstubAllEnvs();
});
