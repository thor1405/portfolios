/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Self-contained server bundle for the Docker image (see Dockerfile)
  output: "standalone",
  eslint: { ignoreDuringBuilds: true },
  transpilePackages: ["three"],
  experimental: {
    optimizePackageImports: ["lucide-react", "@react-three/drei", "simple-icons"],
  },
};

export default nextConfig;
