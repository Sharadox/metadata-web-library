import type { BranchEnvironment } from "@sharadox/metadata-web-library/branch-address/type";

/** `development` and its feature branches (`<feature>.development`): the branches with their own subdomain. */
const DEVELOPMENT_BRANCH = /^(?:[a-z0-9]+(?:-[a-z0-9]+)*\.)?development$/;

/**
 * The address of the deployment's own branch: the site's address in production, and on a preview the branch put
 * before it (`development.<domain>`, `<feature>.development.<domain>`, `development.<product>.<domain>`). Next.js
 * would otherwise take Vercel's `*.vercel.app` address for previews. Outside Vercel, the site's address.
 *
 * @example
 * branchAddress("https://sharadox.com"); // "https://development.sharadox.com" on development's preview
 */
export function branchAddress(url: string, environment: BranchEnvironment = process.env): string {
  const branch = environment.VERCEL_GIT_COMMIT_REF ?? "";
  if (environment.VERCEL_ENV !== "preview" || !DEVELOPMENT_BRANCH.test(branch)) return url;
  return url.replace("://", `://${branch}.`);
}
