import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      // Preview environments sit behind a shared proxy; never let intermediary
      // caches hold onto full pages (a cached error document would otherwise be
      // served to every preview viewer until it expired naturally).
      {
        source: "/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store, max-age=0, must-revalidate" },
        ],
      },
    ];
  },
};

export default nextConfig;
