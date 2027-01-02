import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, test, vi } from "vitest";

vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("not found");
  },
}));
const { fileRoute, localizedShareImage, pageShareImage, securityTextRoute, socialImageRoute, textRoute } =
  await import("@sharadox/metadata-web-library/route");

const locales = { staticParams: () => [{ locale: "en" }, { locale: "pt" }] };
const context = <Parameters>(params: Parameters) => ({ params: Promise.resolve(params) });
afterEach(() => {
  vi.restoreAllMocks();
});

test("serves text as plain text, or as the type given", async () => {
  const response = await textRoute(() => "# Site").GET();
  expect(response.headers.get("content-type")).toBe("text/plain; charset=utf-8");
  expect(await response.text()).toBe("# Site");
  expect((await textRoute(async () => "x", "text/markdown").GET()).headers.get("content-type")).toBe("text/markdown");
});

test("serves a file from the application's folder, as Markdown by default", async () => {
  const application = mkdtempSync(join(tmpdir(), "route-"));
  writeFileSync(join(application, "LICENSE.md"), "# License");
  vi.spyOn(process, "cwd").mockReturnValue(application);
  const response = await fileRoute("LICENSE.md").GET();
  expect(response.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
  expect(await response.text()).toBe("# License");
});

test("serves the security.txt with its own address", async () => {
  const text = await (
    await securityTextRoute({
      contact: "mailto:security@example.com",
      url: "https://example.com",
      preferredLanguages: ["en"],
    }).GET()
  ).text();
  expect(text).toContain("Contact: mailto:security@example.com");
  expect(text).toContain("Canonical: https://example.com/.well-known/security.txt");
  expect(text).toContain("Preferred-Languages: en");
});

test("gives the security.txt the branch's own address on a preview", async () => {
  vi.stubEnv("VERCEL_ENV", "preview");
  vi.stubEnv("VERCEL_GIT_COMMIT_REF", "development");
  const text = await (
    await securityTextRoute({ contact: "mailto:security@example.com", url: "https://example.com" }).GET()
  ).text();
  expect(text).toContain("Canonical: https://development.example.com/.well-known/security.txt");
  vi.unstubAllEnvs();
});

test("draws every social image in every language, and refuses other names", async () => {
  const render = vi.fn(({ locale, name }) => new Response(`${locale}/${name}`));
  const route = socialImageRoute({ locales, render });
  const parameters = route.generateStaticParams();
  expect(parameters).toContainEqual({ locale: "pt", name: "landscape.png" });
  expect(parameters).toHaveLength(2 * parameters.filter(({ locale }) => locale === "en").length);
  expect(
    await (
      await route.GET(new Request("https://example.com"), context({ locale: "en", name: "landscape.png" }))
    ).text(),
  ).toBe("en/landscape.png");
  await expect(
    route.GET(new Request("https://example.com"), context({ locale: "en", name: "other.png" })),
  ).rejects.toThrow("not found");
});

test("gives a share image's size, type, alt text and languages, and draws it at that size", async () => {
  const render = vi.fn(({ locale, width, height }) => new Response(`${locale} ${width}×${height}`));
  const image = localizedShareImage({ locales, alt: "Site", render });
  expect(image).toMatchObject({ size: { width: 1200, height: 630 }, contentType: "image/png", alt: "Site" });
  expect(image.generateStaticParams()).toEqual([{ locale: "en" }, { locale: "pt" }]);
  expect(await (await image.image(context({ locale: "pt" }))).text()).toBe("pt 1200×630");
});

describe("pageShareImage", () => {
  const localesWithDefault = { ...locales, defaultLocale: "en" };
  const pages = (locale: string) => [
    { path: "" },
    { path: "/privacy", title: locale === "pt" ? "Privacidade" : "Privacy", description: "How." },
    { path: "/license", title: "License" },
    { path: "/portfolio/house", title: "House" },
    { path: "/portfolio/shop", title: "Shop" },
    { path: "/services/shop", title: "Shop Services" },
    { path: "/documentation/icon", title: "Icon" },
    { path: "/documentation/component/about/feed", title: "Feed" },
  ];
  const render = vi.fn(
    ({ locale, path, title, width, height }) => new Response(`${locale} ${path || "/"} ${title} ${width}×${height}`),
  );

  test("gives a page's opengraph-image its size, type, alt text (its title) and languages, and draws it", async () => {
    const image = pageShareImage({ locales: localesWithDefault, pages, render, path: "/privacy" });
    expect(image).toMatchObject({ size: { width: 1200, height: 630 }, contentType: "image/png", alt: "Privacy" });
    expect(await image.generateStaticParams()).toEqual([{ locale: "en" }, { locale: "pt" }]);
    expect(await (await image.image(context({ locale: "pt" }))).text()).toBe("pt /privacy Privacidade 1200×630");
    expect(render).toHaveBeenLastCalledWith({
      locale: "pt",
      path: "/privacy",
      title: "Privacidade",
      description: "How.",
      width: 1200,
      height: 630,
    });
  });

  test("takes the alt text given, for a page without a title of its own (the home page)", async () => {
    const image = pageShareImage({ locales: localesWithDefault, pages, render, path: "", alt: "Sharadox" });
    expect(image.alt).toBe("Sharadox");
    expect(await (await image.image(context({ locale: "en" }))).text()).toBe("en / undefined 1200×630");
  });

  test("asks for an alt text when the page has no title, or is many pages", () => {
    expect(() => pageShareImage({ locales: localesWithDefault, pages, render, path: "" })).toThrow(
      'The share image of "" needs an alt text',
    );
    expect(() => pageShareImage({ locales: localesWithDefault, pages, render, path: "/portfolio/[project]" })).toThrow(
      'The share image of "/portfolio/[project]" needs an alt text',
    );
  });

  test("draws one card per page of a dynamic segment, each with its own title", async () => {
    const image = pageShareImage({
      locales: localesWithDefault,
      pages,
      render,
      path: "/portfolio/[project]",
      alt: "Portfolio",
    });
    expect(await image.generateStaticParams()).toEqual([
      { locale: "en", project: "house" },
      { locale: "en", project: "shop" },
      { locale: "pt", project: "house" },
      { locale: "pt", project: "shop" },
    ]);
    expect(await (await image.image(context({ locale: "pt", project: "shop" }))).text()).toBe(
      "pt /portfolio/shop Shop 1200×630",
    );
    await expect(image.image(context({ locale: "pt", project: "boat" }))).rejects.toThrow("not found");
  });

  test("draws one card per page of a catch-all segment, however deep, its parameter every part left", async () => {
    const image = pageShareImage({
      locales: localesWithDefault,
      pages,
      render,
      path: "/documentation/[...module]",
      alt: "Documentation",
    });
    expect(await image.generateStaticParams()).toEqual([
      { locale: "en", module: ["icon"] },
      { locale: "en", module: ["component", "about", "feed"] },
      { locale: "pt", module: ["icon"] },
      { locale: "pt", module: ["component", "about", "feed"] },
    ]);
    expect(await (await image.image(context({ locale: "en", module: ["component", "about", "feed"] }))).text()).toBe(
      "en /documentation/component/about/feed Feed 1200×630",
    );
    await expect(image.image(context({ locale: "en", module: ["component", "about"] }))).rejects.toThrow("not found");
    // A catch-all matches at least one part: the segment's own address isn't one of its pages.
    const root = pageShareImage({ locales: localesWithDefault, pages, render, path: "/[...page]", alt: "Any" });
    expect(
      (await root.generateStaticParams()).map((parameters) => (parameters as Record<string, unknown>).page),
    ).not.toContainEqual([""]);
  });

  test("refuses languages the site doesn't have", async () => {
    const image = pageShareImage({ locales: localesWithDefault, pages, render, path: "/privacy" });
    await expect(image.image(context({ locale: "fr" }))).rejects.toThrow("not found");
  });
});
