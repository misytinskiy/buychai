import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  redirects() {
    return [
      { source: "/blog/your-everyday-tea", destination: "/blog/how-much-tea", permanent: true },
      { source: "/blog/a-small-tea-break", destination: "/blog/puer-for-beginners", permanent: true },
      { source: "/design-2", destination: "/", permanent: true },
      { source: "/design-2/catalog", destination: "/catalog", permanent: true },
    ];
  },
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
