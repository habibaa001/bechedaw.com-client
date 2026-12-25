import type { NextConfig } from "next";
const server = (process.env.SERVER_URL ?? "http://localhost:5000").replace(
  /\/$/,
  "",
);
const config: NextConfig = {
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${server}/api/:path*` }];
  },
  images: { unoptimized: true },
};
export default config;
