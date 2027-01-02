# @sharadox/metadata-web-library

Everything search engines, share cards and installation need from a Next.js site, built from a few facts about it.

- **Page metadata:** title and template, description, canonical address, hreflang alternates, Open Graph with locales, a large Twitter card, robots rules.
- **Search engine routes:** a localized sitemap with alternates, and robots rules.
- **Installation:** a web app manifest for an installable, online-only site (stable id, standalone window, icons including maskable).
- **App icons:** every icon a site needs (favicon, home screen, manifest, maskable, profile picture) made from one master.
- **Structured data:** JSON-LD rendered safely, and a graph helper to link several nodes.
- **Share cards:** one Open Graph and Twitter card per page and language, with the page's own title, rendered from JSX with your fonts at build time.

## Install

```sh
pnpm add @sharadox/metadata-web-library @sharadox/internationalization-web-library
```

## Use

```ts
// src/app/[locale]/layout.tsx
import { pageMetadata } from "@sharadox/metadata-web-library/page-metadata";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return pageMetadata({
    name: "Sharadox",
    url: "https://sharadox.com",
    locales: LOCALES,
    locale,
    title: "Sharadox · Technologies that simplify the world",
    description: "…",
    titleTemplate: "%s · Sharadox",
  });
}
```

```ts
// src/app/sitemap.ts, robots.ts, manifest.ts
export default () => localizedSitemap({ url: "https://sharadox.com", locales: LOCALES, otherPriority: 0.9 });
export default () => robots({ url: "https://sharadox.com", indexable: true });
export default () => webManifest({ name: "Sharadox", backgroundColor: "#000000", themeColor: "#000000" });
```

```tsx
<StructuredData data={structuredDataGraph(organization, website)} />
```

### A share card for every page

Share cards are Next.js's own file metadata: each page's segment has an `opengraph-image.tsx`, and Next.js names it in
the page's `og:image` and `twitter:image` itself (`/<locale><path>/opengraph-image?<hash>`; Twitter takes the Open
Graph card when the segment has no `twitter-image`). `pageShareImage` gives everything the file exports: its size,
type and alt text, the languages (and the pages under a dynamic segment, or under a catch-all one last,
`/documentation/[...module]`, however deep) to draw at build time, and the image, drawn
from the site's list of pages with each page's title in each language and the brand's design:

```tsx
// src/app/[locale]/privacy/opengraph-image.tsx
const card = pageShareImage({ locales: LOCALES, pages: sitePages, render: renderShareImage, path: "/privacy" });
export const { size, contentType, alt, generateStaticParams } = card;
export default card.image;
```

- `pages(locale)` lists every page with its title and description in that language; a page without a title (the home
  page) gets the brand's own card.
- `path` is the segment's address after the locale: `""` for the home page, and a dynamic segment in brackets,
  `"/portfolio/[project]"`, draws one card for each page under it.
- Next.js takes one alt text per file, the same in every language and for every page under a dynamic segment: the
  page's title in the default language, or `alt` (which the home page and a dynamic segment must give).
- Every page needs its own file, or it shows the card of the nearest segment above it that has one.
- The home segment keeps a `twitter-image.tsx` too, so the address `/<locale>/twitter-image` keeps working:
  `export { size, contentType, alt, generateStaticParams, default } from "./opengraph-image";`.
- `pageMetadata` names no image unless given `image`, which would hide the segment's file. On a Vercel preview it
  points `VERCEL_BRANCH_URL` at the branch's own domain, as Next.js names these files there whatever `metadataBase`
  says (a `*.vercel.app` address otherwise).

With Cache Components (`cacheComponents: true`), a `render` that reads files (fonts, brand pictures) keeps the image
from being prerendered. Draw the card's bytes in a cached function, and it is prerendered at build like the rest:

```tsx
async function drawCard(options: Parameters<typeof renderShareImage>[0]) {
  "use cache";
  cacheLife("max");
  return new Uint8Array(await (await renderShareImage(options)).arrayBuffer());
}
const card = pageShareImage({
  locales: LOCALES,
  pages: sitePages,
  path: "/privacy",
  render: async (options) => new Response(await drawCard(options), { headers: { "content-type": "image/png" } }),
});
```

## App icons

One master makes every icon. It is `src/app/icon.svg`, which Next.js also serves as the SVG favicon:

- a square `viewBox`
- a full-bleed background (no rounded corners; each platform applies its own mask). A background that isn't one flat color (a texture, a photo) goes in an element with `id="background"`, which is left out while the mark is measured
- the mark centered, its larger side **half** of the icon's side

With the mark in the middle half, it stays clear of every mask (circles, rounded squares, and the maskable safe zone, a circle 80% wide), so the same picture serves as the favicon, the home screen icon, the maskable icon and the social profile picture.

```sh
pnpm add -D @resvg/resvg-js
pnpm exec application-icon-build    # or: application-icon-build path/to/master.svg
```

`application-icons`, the command's old name, still runs it while sites' scripts call it by that name.

The command checks the master (square, mark at 50% ± 2%) and writes:

| File                                         | Size             | Used for                                                                                           |
| -------------------------------------------- | ---------------- | -------------------------------------------------------------------------------------------------- |
| `src/app/favicon.ico`                        | 16, 32 and 48 px | Browser tabs, bookmarks, Windows                                                                   |
| `src/app/apple-icon.png`                     | 180 px           | iPhone and iPad home screens                                                                       |
| `public/source/application-icon/192x192.png` | 192 px           | Web app manifest (`DEFAULT_ICONS`)                                                                 |
| `public/source/application-icon/512x512.png` | 512 px           | Web app manifest, install dialogs, Android adaptive icons (maskable: the mark is in the safe zone) |
| `public/source/application-icon/index.png`   | 1080 px          | Profile picture for social profiles and the JSON-LD logo, so the same image shows everywhere       |

Commit the files; builds don't run the command. Run it again whenever the master changes.

## API

| Import                    | Export                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `…/page-metadata`         | `pageMetadata({ name, url, locales, locale, title, description, path?, titleTemplate?, keywords?, indexable?, image? })` → Next.js `Metadata` (`image`: a page's own 1200×630 card, such as a brand library's static file under `/source/`, its type from its extension)                                                                                                                                                                                               |
| `…/branch-address`        | `branchAddress(url, environment?)`: the deployment's own address, `url` in production and outside Vercel, `<branch>.<host>` on a preview of `development` or `<feature>.development`. Page metadata, the sitemap, robots and security.txt use it, and page metadata has Next.js name the share card files on it, so no address is ever a preview's `*.vercel.app`                                                                                                      |
| `…/sitemap`               | `localizedSitemap({ url, locales, paths?, priority?, otherPriority?, changeFrequency?, lastModified? })`                                                                                                                                                                                                                                                                                                                                                               |
| `…/robots`                | `robots({ url, indexable })`                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `…/social-image`          | `SOCIAL_IMAGES` (landscape 16:9 and portrait 9:16, each also with the site's headline; the background alone, landscape, portrait and square; a rounded email card of the landscape headline, drawn at 768 by 432 and shown at 256 by 144 (`display`)), `socialImageScale()`, `socialMarkSize()` (half the shorter side), `isSocialImageName()`: the images a brand posts on social media, drawn by each site with `shareImage` and served at `/<locale>/social/<name>` |
| `…/manifest`              | `webManifest({ name, shortName?, description?, id?, startUrl?, backgroundColor, themeColor, icons? })`, `DEFAULT_ICONS` (`/icon.svg`, `/source/application-icon/192x192.png`, `/source/application-icon/512x512.png`, also maskable)                                                                                                                                                                                                                                   |
| `…/structured-data`       | `<StructuredData data>` (escapes `<`)                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `…/structured-data-graph` | `structuredDataGraph(...nodes)` → `{ "@context", "@graph" }`                                                                                                                                                                                                                                                                                                                                                                                                           |
| `…/share-image`           | `shareImage(element, { width?, height?, fonts? })`, `SHARE_IMAGE_SIZE` (1200×630)                                                                                                                                                                                                                                                                                                                                                                                      |
| `…/share-card`            | the type `ShareCardPage` (`{ path, title?, description? }`): a page and what its card says, as a site lists its pages for `pageShareImage`                                                                                                                                                                                                                                                                                                                             |
| `…/llms-text`             | `llmsText({ title, summary, details?, sections: [{ title, lines, style? }] })` → the site's `llms.txt` (llmstxt.org) for AI assistants                                                                                                                                                                                                                                                                                                                                 |
| `…/route`                 | `textRoute`, `fileRoute`, `securityTextRoute`, `socialImageRoute`, `pageShareImage` (a page segment's `opengraph-image`, with the page's title), `localizedShareImage` (one card per language, the older way): the handlers of llms.txt, LICENSE.md, security.txt, the social images and the share cards, so a site's route file keeps only its segment settings                                                                                                       |
| `…/application-icons`     | `applicationIconFiles(svg, render, { tolerance? })` → `[{ path, contents }]`, `markShare(pixels, size)`, `MARK_SHARE` (0.5), `MASTER_PATH`, `ApplicationIconError`; the `application-icon-build` command (`application-icons` still runs it)                                                                                                                                                                                                                           |
| `…/svg-render`            | `renderSvg(svg, size)` → `{ size, png, pixels }` (resvg, the optional `@resvg/resvg-js` peer dependency)                                                                                                                                                                                                                                                                                                                                                               |
| `…/ico`                   | `icoFile([{ size, png }])` → a Windows icon file (`favicon.ico`) holding PNG images                                                                                                                                                                                                                                                                                                                                                                                    |
| `…/security-text`         | `securityText({ contact, canonical, expires?, preferredLanguages?, policy? })` → `/.well-known/security.txt` (RFC 9116), valid a year from the build                                                                                                                                                                                                                                                                                                                   |

## Develop

`pnpm verify` runs formatting, lint, type-check, tests with 100% coverage and the build. Branches follow `<feature>.development` → `development` → `index`, and releases are `v<version>` tags on `index`.

## License

Licença de Código Aberto Sharadox (Sharadox Open Source License), versão 0.3.0. See [LICENSE.md](LICENSE.md): the [Portuguese text](source/license/portuguese.md) is the binding one, the [English translation](source/license/english.md) is for convenience.
