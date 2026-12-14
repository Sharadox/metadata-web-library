import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, expect, test, vi } from "vitest";

vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("not found");
  },
}));
const { fileRoute, localizedShareImage, securityTextRoute, shareCardRoute, socialImageRoute, textRoute } =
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

test("draws a share card for every page in every language, and refuses other pages and languages", async () => {
  const pages = vi.fn((locale: string) => [
    { path: "" },
    { path: "/privacy", title: locale === "pt" ? "Privacidade" : "Privacy", description: "How." },
  ]);
  const render = vi.fn(
    ({ locale, path, title, width, height }) => new Response(`${locale} ${path || "/"} ${title} ${width}×${height}`),
  );
  const route = shareCardRoute({ locales, pages, render });
  expect(await route.generateStaticParams()).toEqual([
    { locale: "en", path: ["index.png"] },
    { locale: "en", path: ["privacy", "index.png"] },
    { locale: "pt", path: ["index.png"] },
    { locale: "pt", path: ["privacy", "index.png"] },
  ]);
  const draw = (locale: string, path: string[]) =>
    route.GET(new Request("https://example.com"), context({ locale, path }));
  expect(await (await draw("pt", ["privacy", "index.png"])).text()).toBe("pt /privacy Privacidade 1200×630");
  expect(render).toHaveBeenLastCalledWith({
    locale: "pt",
    path: "/privacy",
    title: "Privacidade",
    description: "How.",
    width: 1200,
    height: 630,
  });
  expect(await (await draw("en", ["index.png"])).text()).toBe("en / undefined 1200×630");
  await expect(draw("en", ["contact", "index.png"])).rejects.toThrow("not found");
  await expect(draw("en", ["privacy"])).rejects.toThrow("not found");
  await expect(draw("fr", ["index.png"])).rejects.toThrow("not found");
});

test("takes the pages from an asynchronous list too", async () => {
  const route = shareCardRoute({
    locales,
    pages: async () => [{ path: "/a", title: "A" }],
    render: ({ title }) => new Response(title),
  });
  expect(await route.generateStaticParams()).toHaveLength(2);
  expect(
    await (
      await route.GET(new Request("https://example.com"), context({ locale: "en", path: ["a", "index.png"] }))
    ).text(),
  ).toBe("A");
});
