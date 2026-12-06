const nextConfig = {
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,

  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'www.lpu.in' },
      { protocol: 'https', hostname: 'lpusite.lpu.in' },
    ],
    formats: ['image/webp'],
  },

  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || '',
  },

  compress: true,

  poweredByHeader: false,

  reactStrictMode: true,

  webpack: (config, { isServer }) => {
    if (!isServer) {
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
