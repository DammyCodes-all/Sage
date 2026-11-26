import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /*
   * Every route is participant-scoped: the header, landing page and learner
   * pages all read the participant cookie. Cache Components would require a
   * Suspense boundary around each of those reads for little benefit, so this
   * app renders dynamically instead.
   */
  cacheComponents: false,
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
