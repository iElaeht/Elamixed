import type { NextConfig } from "next"

const allowedDevOrigins = ["localhost", "127.0.0.1"]
const extra = process.env.ALLOWED_DEV_ORIGINS
if (extra) {
  allowedDevOrigins.push(...extra.split(",").map((s) => s.trim()).filter(Boolean))
}

const nextConfig: NextConfig = {
  allowedDevOrigins,
  experimental: {},
}

export default nextConfig
