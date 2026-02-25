import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['@napi-rs/canvas', 'sharp', 'gif-encoder-2'],
};

export default nextConfig;
