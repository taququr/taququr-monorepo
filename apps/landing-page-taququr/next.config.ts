import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  /* config options here */
  turbopack: {
    rules: {
      // Video files imported from source/public resolve to their emitted URL.
      "*.mp4": { type: "asset" },
    },
  },
  webpack(config) {
    config.resolve.alias["@taququr/ui/theme.css"] = path.resolve(__dirname, "../packages/ui/dist/theme.css");
    return config;
  },
  // output: "export",
  // images: {
  //   remotePatterns: [
  //     {
  //       protocol: "https",
  //       hostname: "cdn.sanity.io",
  //       port: "",
  //       pathname: "/**",
  //     },
  //   ],
  // },
  experimental: {
    agentFeedback: true,
  },
  // cacheComponents: true,
  // partialPrefetching: true,
};

export default nextConfig;
