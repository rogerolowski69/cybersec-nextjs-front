import createMDX from "@next/mdx";
import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";
import { mdxPlugins } from "./src/lib/mdx/options.ts";
import { securityHeaders } from "./src/lib/security/headers.ts";

const target = process.env.BUILD_TARGET ?? "server";
const basePath = process.env.BASE_PATH ?? "";

const withMDX = createMDX({
  options: { ...mdxPlugins, tableCellAlignToStyle: false } as Parameters<
    typeof createMDX
  >[0] extends { options?: infer Options }
    ? Options
    : never,
});

export default function config(phase: string): NextConfig {
  const base: NextConfig = {
    reactStrictMode: true,
    poweredByHeader: false,
    productionBrowserSourceMaps: false,
    trailingSlash: true,
    basePath,
    env: { NEXT_PUBLIC_BASE_PATH: basePath },
    images: { unoptimized: true },
    turbopack: { root: import.meta.dirname },
  };

  if (target === "export") base.output = "export";
  if (target === "standalone") base.output = "standalone";

  // A static export has no server to send headers; the host must (see docs).
  if (target !== "export") {
    const context = {
      https: process.env.SITE_URL?.startsWith("https://") ?? false,
      development: phase === PHASE_DEVELOPMENT_SERVER,
    };
    base.headers = async () => [{ source: "/:path*", headers: securityHeaders(context) }];
  }

  return withMDX(base);
}
