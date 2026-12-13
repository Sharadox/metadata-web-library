import { branchAddress } from "@sharadox/metadata-web-library/branch-address";
import type { RobotsOptions, RobotsRules } from "@sharadox/metadata-web-library/robots/type";

/**
 * robots.txt rules: everything allowed, with the sitemap and host, or everything disallowed while the site isn't
 * indexable. The addresses are the branch's own (`branchAddress`).
 *
 * @example
 * // src/app/robots.ts
 * export default () => robots({ url: "https://sharadox.com", indexable: true });
 */
export function robots({ url, indexable }: RobotsOptions): RobotsRules {
  const site = branchAddress(url);
  return indexable
    ? { rules: { userAgent: "*", allow: "/" }, sitemap: `${site}/sitemap.xml`, host: site }
    : { rules: { userAgent: "*", disallow: "/" } };
}
