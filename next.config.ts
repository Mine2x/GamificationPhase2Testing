import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  experimental: {
    serverActions: {
      allowedOrigins: ["uat-hwl-apac-4pl.hellmann.net:8443"],
    },
  },
};

export default nextConfig;
