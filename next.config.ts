import type { NextConfig } from "next";

// Cache Components is intentionally off: every page here is static, and the
// scroll/WebGL choreography relies on routes unmounting normally on navigation
// (Cache Components keeps previous routes alive inside hidden <Activity>).
const nextConfig: NextConfig = {
  reactStrictMode: true,
};

export default nextConfig;
