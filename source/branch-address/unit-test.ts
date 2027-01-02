import { afterEach, expect, test, vi } from "vitest";
import { branchAddress } from "@sharadox/metadata-web-library/branch-address";

afterEach(() => {
  vi.unstubAllEnvs();
});

test("puts a preview on its branch's own subdomain of the site's address", () => {
  expect(branchAddress("https://sharadox.com", { VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "development" })).toBe(
    "https://development.sharadox.com",
  );
  expect(
    branchAddress("https://account.luispiresdecor.com", {
      VERCEL_ENV: "preview",
      VERCEL_GIT_COMMIT_REF: "share-address.development",
    }),
  ).toBe("https://share-address.development.account.luispiresdecor.com");
});

test("keeps the site's address in production, outside Vercel and on branches that aren't development's", () => {
  expect(branchAddress("https://sharadox.com", { VERCEL_ENV: "production", VERCEL_GIT_COMMIT_REF: "index" })).toBe(
    "https://sharadox.com",
  );
  expect(branchAddress("https://sharadox.com", {})).toBe("https://sharadox.com");
  for (const branch of ["index", "main", "dependabot/npm/x", "Upper.development", "a..development", ".development"])
    expect(branchAddress("https://sharadox.com", { VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: branch })).toBe(
      "https://sharadox.com",
    );
});

test("a local test server given a preview build's target and branch, with no Vercel marker, names the branch too", () => {
  // The shared Playwright configuration gives the server VERCEL_TARGET_ENV, never VERCEL_ENV (a test-route gate marker),
  // so pages drawn on request carry the same address as the build's prerendered ones.
  expect(
    branchAddress("https://sharadox.com", { VERCEL_TARGET_ENV: "preview", VERCEL_GIT_COMMIT_REF: "menu.development" }),
  ).toBe("https://menu.development.sharadox.com");
  expect(branchAddress("https://sharadox.com", { VERCEL_TARGET_ENV: "production", VERCEL_ENV: "preview" })).toBe(
    "https://sharadox.com",
  );
});

test("reads the process's environment by default", () => {
  vi.stubEnv("VERCEL_ENV", "preview");
  vi.stubEnv("VERCEL_GIT_COMMIT_REF", "development");
  expect(branchAddress("https://eduardos.sharadox.com")).toBe("https://development.eduardos.sharadox.com");
});
