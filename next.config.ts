import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/chatgpt",
  assetPrefix: "/chatgpt/",
  images: { unoptimized: true },
  trailingSlash: true
};

export default nextConfig;
