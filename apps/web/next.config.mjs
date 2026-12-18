/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@hosos/types'],
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
