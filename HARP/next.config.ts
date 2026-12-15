import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  experimental: { cpus: 1 },
  env: { NEXT_PUBLIC_CONTENT_SOURCE: process.env.CONTENT_SOURCE === "reference" ? "reference" : "harp" },
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  async redirects() {
    return [
      // URL parity with the static export (…/index.html → clean URL)
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/:path*/index.html", destination: "/:path*", permanent: true },
      { source: "/products", destination: "/capabilities", permanent: false },
      { source: "/products/:path*", destination: "/capabilities/:path*", permanent: false },
      { source: "/capabilities/bm-30t", destination: "/capabilities/robotic-assembly", permanent: false },
      { source: "/capabilities/bm-40s", destination: "/capabilities/automated-inspection", permanent: false },
      { source: "/capabilities/tm-10t", destination: "/capabilities/precision-machining", permanent: false },
      { source: "/capabilities/bm-10t", destination: "/capabilities/system-integration", permanent: false },
      { source: "/workshops", destination: "/newsroom/filters/completed", permanent: false },
      { source: "/workshops/:path*", destination: "/newsroom/:path*", permanent: false },
      { source: "/newsroom/filters/all", destination: "/newsroom/filters/completed", permanent: false },
    ];
  },
};

export default config;
