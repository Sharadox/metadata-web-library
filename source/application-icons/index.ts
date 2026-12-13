import { icoFile } from "@sharadox/metadata-web-library/ico";
import type {
  ApplicationIconFile,
  ApplicationIconOptions,
} from "@sharadox/metadata-web-library/application-icons/type";
import type { RenderSvg } from "@sharadox/metadata-web-library/svg-render/type";

/**
 * The mark's share of the icon's side. With the mark inside the middle half, it stays clear of every mask: circles,
 * rounded squares and the maskable icon's safe zone (a circle 80% wide). So one master works everywhere.
 */
export const MARK_SHARE = 0.5;

/** Where the master lives: `src/app/icon.svg`, which Next.js also serves as the SVG favicon. */
export const MASTER_PATH = "src/app/icon.svg";

/** Sizes measured: the mark is found at this size. */
const MEASURE_SIZE = 512;

/** A background that isn't one flat color (a photo, a texture) goes in an element with this id; it's left out while the
 * mark is measured. */
export const BACKGROUND_ID = "background";
/** Why a master can't make an application icon set. */
export class ApplicationIconError extends Error {
  override name = "ApplicationIconError";
}

/** The width and height of an SVG's `viewBox`, or undefined when it has none. */
function viewBox(svg: string): [number, number] | undefined {
  const match = /<svg\b[^>]*\bviewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)\s*"/.exec(svg);
  return match ? [Number(match[1]), Number(match[2])] : undefined;
}

/**
 * The mark's share of a square image's side: the larger side of the box around every pixel that differs from the
 * top-left one (the background), over the image's side. 0 when the image is only background.
 */
export function markShare(pixels: Uint8Array, size: number): number {
  const distance = (at: number) =>
    Math.abs(pixels[at]! - pixels[0]!) +
    Math.abs(pixels[at + 1]! - pixels[1]!) +
    Math.abs(pixels[at + 2]! - pixels[2]!) +
    Math.abs(pixels[at + 3]! - pixels[3]!);
  let [left, top, right, bottom] = [size, size, -1, -1];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Antialiased edges barely differ from the background; they don't count.
      if (distance((y * size + x) * 4) <= 24) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  return right < 0 ? 0 : Math.max(right - left + 1, bottom - top + 1) / size;
}

/**
 * The master without its marked background (the element with `id="background"`, see `BACKGROUND_ID`), so only the
 * mark is left to measure. Masters with a plain background are returned as they are.
 */
export function withoutBackground(svg: string) {
  return svg.replace(new RegExp(`<(\\w+)\\b[^>]*\\bid="${BACKGROUND_ID}"[^>]*?(?:/>|>[\\s\\S]*?</\\1>)`), "");
}
/**
 * Every application icon a site needs, made from one master: a square SVG with a full-bleed background and the mark taking
 * half of its side, centered (`MARK_SHARE`). A background that isn't one flat color (a texture, a photo) goes in an
 * element with `id="background"`, so the mark can still be measured. The master stays `src/app/icon.svg`; from it come
 *
 * - `src/app/favicon.ico` (16, 32 and 48 pixels)
 * - `src/app/apple-icon.png` (180 pixels, the home screen icon on iPhone and iPad)
 * - `public/source/application-icon/192x192.png` and `512x512.png` (the web app manifest's icons; the 512 one is also
 *   its maskable icon, since the mark sits inside the safe zone), served at `/source/application-icon/…`
 * - `public/source/application-icon/index.png` (1080 pixels, the profile picture for social profiles and the
 *   JSON-LD logo, so the same image shows everywhere)
 *
 * Throws an `ApplicationIconError` when the master isn't square or the mark isn't half of its side.
 *
 * @example
 * for (const file of applicationIconFiles(readFileSync(MASTER_PATH, "utf8"), renderSvg)) writeFileSync(file.path, file.contents);
 */
export function applicationIconFiles(
  svg: string,
  render: RenderSvg,
  { tolerance = 0.02 }: ApplicationIconOptions = {},
): ApplicationIconFile[] {
  const box = viewBox(svg);
  if (!box || box[0] !== box[1])
    throw new ApplicationIconError("The master must be a square SVG, with a viewBox as wide as it is tall.");
  // A textured background would count as the mark everywhere; measure the mark without it.
  const measured = render(withoutBackground(svg), MEASURE_SIZE);
  const share = markShare(measured.pixels, measured.size);
  if (Math.abs(share - MARK_SHARE) > tolerance)
    throw new ApplicationIconError(
      `The mark takes ${Math.round(share * 100)}% of the icon's side; it must take ${MARK_SHARE * 100}%, centered on a full-bleed background.`,
    );
  const png = (size: number) => render(svg, size).png;
  return [
    { path: "src/app/favicon.ico", contents: icoFile([16, 32, 48].map((size) => ({ size, png: png(size) }))) },
    { path: "src/app/apple-icon.png", contents: png(180) },
    // The site's static files live in public/source/, named like a brand library's generated icons. The mark already
    // sits inside the maskable safe zone, so the manifest's maskable icon is the same 512-pixel picture.
    { path: "public/source/application-icon/192x192.png", contents: png(192) },
    { path: "public/source/application-icon/512x512.png", contents: png(512) },
    { path: "public/source/application-icon/index.png", contents: png(1080) },
  ];
}
