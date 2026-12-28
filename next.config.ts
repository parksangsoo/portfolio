import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  async redirects() {
    return [
      { source: "/projects/:slug", destination: "/#projects", permanent: false },
    ];
  },
  partialPrefetching: true,
  images: {
    // 주요 화면 이미지는 글자가 많아 기본값(75)보다 높은 품질도 허용
    qualities: [75, 90],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
