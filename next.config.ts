import type { NextConfig } from "next";

// Sites allowed to show the chat in an iframe (public/embed.js), as a
// space-separated list, e.g. "https://greedyadventures.com https://www.greedyadventures.com".
// Read at build time. Every other page can only be framed by this deployment.
const embedOrigins = (process.env.EMBED_ALLOWED_ORIGINS ?? "").split(/[\s,]+/).filter(Boolean);

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/((?!embed$).*)",
        headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'self'" }],
      },
      {
        source: "/embed",
        headers: [{ key: "Content-Security-Policy", value: ["frame-ancestors 'self'", ...embedOrigins].join(" ") }],
      },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "v2studio.greedyadventures.com", pathname: "/**" },
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
    ],
  },
};

export default nextConfig;
