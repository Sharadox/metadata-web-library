export interface WebManifestOptions {
  name: string;
  /** Shown under the home screen icon (about 12 characters); `name` by default. */
  shortName?: string;
  description?: string;
  /** A stable identity, so browsers treat the app as the same one if `startUrl` changes; "/" by default. */
  id?: string;
  /** "/" by default. */
  startUrl?: string;
  /** Splash and window colors. */
  backgroundColor: string;
  themeColor: string;
  /**
   * Icons; by default `/icon.svg` (any size), `/source/application-icon/192x192.png` and
   * `/source/application-icon/512x512.png`, the latter also with purpose "maskable" (the mark sits inside the safe
   * zone for round launchers).
   */
  icons?: { src: string; sizes: string; type: string; purpose?: "any" | "maskable" | "monochrome" }[];
}
