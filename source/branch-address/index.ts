import { vercelDeployment } from "@sharadox/web-library/deployment/vercel-deployment";
import type { BranchEnvironment } from "@sharadox/metadata-web-library/branch-address/type";

/** `development` and its feature branches (`<feature>.development`): the branches with their own subdomain. */
const DEVELOPMENT_BRANCH = /^(?:[a-z0-9]+(?:-[a-z0-9]+)*\.)?development$/;

/**
 * The address of the deployment's own branch: the site's address in production, and on a preview the branch put
 * before it (`development.<domain>`, `<feature>.development.<domain>`, `development.<product>.<domain>`). Next.js
 * would otherwise take Vercel's `*.vercel.app` address for previews. Outside Vercel, the site's address, unless a local
 * test server is given a preview build's target and branch (`vercelDeployment`: `VERCEL_TARGET_ENV`, no Vercel marker).
 *
 * @example
 * branchAddress("https://sharadox.com"); // "https://development.sharadox.com" on development's preview
 */
export function branchAddress(url: string, environment: BranchEnvironment = process.env): string {
  const { target, branch } = vercelDeployment(environment);
  if (target !== "preview" || !DEVELOPMENT_BRANCH.test(branch)) return url;
  return url.replace("://", `://${branch}.`);
}
