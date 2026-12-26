import type { MetadataRoute } from "next";
import type { WebManifestOptions } from "@sharadox/metadata-web-library/manifest/type";

/**
 * The icon files every installable Sharadox site ships: the root `/icon.svg` (Next.js's icon convention) and the
 * PNGs `application-icon-build` writes into the site's static folder, `public/source/application-icon/`. The 512 one
 * is also the maskable icon: the mark sits inside the safe zone.
 */
export const DEFAULT_ICONS: NonNullable<WebManifestOptions["icons"]> = [
  { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
  { src: "/source/application-icon/192x192.png", sizes: "192x192", type: "image/png" },
  { src: "/source/application-icon/512x512.png", sizes: "512x512", type: "image/png" },
  { src: "/source/application-icon/512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
];

/**
 * The web app manifest of an installable, online-only site: it opens in its own window (`standalone`), with a
 * stable id, its colors and icons. No service worker or offline support is involved.
 *
 * @example
 * // src/app/manifest.ts
 * export default () => webManifest({ name: "Sharadox", backgroundColor: "#000000", themeColor: "#000000" });
 */
export function webManifest({
  name,
  shortName = name,
  description,
  id = "/",
  startUrl = "/",
  backgroundColor,
  themeColor,
  icons = DEFAULT_ICONS,
}: WebManifestOptions): MetadataRoute.Manifest {
  return {
    id,
    name,
    short_name: shortName,
    ...(description ? { description } : {}),
    start_url: startUrl,
    display: "standalone",
    background_color: backgroundColor,
    theme_color: themeColor,
    icons: icons.map((icon) => ({ ...icon })),
  };
}
