import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The engine and the session are shared TypeScript source from the workspace, so Next must compile them.
  transpilePackages: ["@memorydots/engine", "@memorydots/session"],
};

export default nextConfig;