import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  output: "export",
  basePath: isProd ? "/typing" : "",
  assetPrefix: isProd ? "/typing/" : "",
  images: { unoptimized: true },
};

export default nextConfig;
