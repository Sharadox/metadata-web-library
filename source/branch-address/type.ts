/** The Vercel system variables that tell which branch a deployment was built from. */
export interface BranchEnvironment {
  /** `production`, `preview` or `development`. */
  VERCEL_ENV?: string;
  /** The git branch Vercel built: `index`, `development`, `<feature>.development`. */
  VERCEL_GIT_COMMIT_REF?: string;
  /** Any other variable (the whole `process.env` may be passed). */
  [name: string]: string | undefined;
}
