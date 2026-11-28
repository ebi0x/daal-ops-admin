import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // DAAL-V81-HEADERS
  poweredByHeader: false,
  async headers() {
    return [{
      source: "/:path*",
      headers: [
{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },

        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Content-Security-Policy", value: "base-uri 'self'; object-src 'none'; frame-ancestors 'none'" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }
      ]
    }];
  },

  /* config options here */
  cacheComponents: false,
partialPrefetching: false,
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
