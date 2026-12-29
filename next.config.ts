import type { NextConfig } from "next";

/**
 * Two builds come from one codebase:
 *
 * - With a server (`npm run dev`, `npm run build`): the site plus the editor.
 * - Static (`npm run export`, used for GitHub Pages): the public site only.
 *
 * Route files ending in `.local.ts(x)` exist only in the first, and those
 * ending in `.static.tsx` only in the second. That is what keeps the editor
 * and its APIs out of the published site.
 */
const isStatic = process.env.STATIC_EXPORT === "1";
/** "/repo-name" when the site lives at user.github.io/repo-name, else "". */
const basePath = isStatic ? (process.env.BASE_PATH ?? "").replace(/\/+$/, "") : "";

const nextConfig: NextConfig = {
  pageExtensions: [isStatic ? "static.tsx" : "local.tsx", ...(isStatic ? [] : ["local.ts"]), "tsx", "ts"],
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  ...(isStatic ? { output: "export", trailingSlash: true, basePath } : {}),
};

export default nextConfig;
