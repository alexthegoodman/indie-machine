import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The server-side Yumon checkpoint (lib/yumon/server.ts) is read with fs, so the tracer can't see it.
  outputFileTracingIncludes: {
    "/api/yumon/**": ["./models/yumon-shinebird-maxfly-int8/**"],
  },
};

export default nextConfig;
