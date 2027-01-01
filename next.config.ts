import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // 85 is for photographs; everything else uses the default.
    qualities: [75, 85],
  },
};

export default nextConfig;
