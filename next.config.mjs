/** @type {import('next').NextConfig} */
const nextConfig = {
  // Standalone output for Docker/container deployment
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,

  // Allow images from LPU CDN and local
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'www.lpu.in' },
      { protocol: 'https', hostname: 'lpusite.lpu.in' },
    ],
    // Optimize local images
    formats: ['image/webp'],
  },

  // Environment variables exposed to browser (leave unset in production so same-origin /api is used)
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || '',
  },

  // Compression
  compress: true,

  // Power by header removal
  poweredByHeader: false,

  // Strict mode for catching bugs early
  reactStrictMode: true,

  // Webpack optimizations
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // Don't bundle server-only packages on the client
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
      };
    }
    return config;
  },
};

export default nextConfig;
