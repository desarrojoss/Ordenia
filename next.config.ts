import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Cloudinary ya optimiza y recorta: se usa su CDN en vez del optimizador de Next.
  images: { loader: "custom", loaderFile: "./src/lib/cloudinary-loader.ts" },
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
