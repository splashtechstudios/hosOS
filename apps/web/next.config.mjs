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
  async rewrites() {
    // Only proxy /api/* on Vercel (frontend) to the Render API backend.
    // On Render and local dev, /api/* is served directly with zero rewrite.
    if (process.env.VERCEL && !process.env.RENDER) {
      const apiBase = (
        process.env.NEXT_PUBLIC_API_URL || 'https://hosos.onrender.com'
      ).replace(/\/$/, '');
      const appUrl = (
        process.env.NEXT_PUBLIC_APP_URL || 'https://osiekaresort.com.ng'
      ).replace(/\/$/, '');

      // Guard against self-proxy loops
      if (apiBase && apiBase !== appUrl && !apiBase.includes('osiekaresort.com.ng')) {
        return {
          beforeFiles: [
            {
              source: '/api/:path*',
              destination: `${apiBase}/api/:path*`,
            },
          ],
        };
      }
    }
    return [];
  },
};

export default nextConfig;
