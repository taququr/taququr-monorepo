import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  turbopack: {
    rules: {
      // Video files imported from source/public resolve to their emitted URL.
      "*.mp4": { type: "asset" },
    },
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
