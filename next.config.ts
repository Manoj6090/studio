
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
    ],
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // Prevent 'async_hooks' from being bundled for the client
      // by providing a fallback that evaluates to false (or an empty module).
      config.resolve.fallback = {
        ...(config.resolve.fallback || {}), // Preserve other fallbacks if they exist
        async_hooks: false, // Stub out async_hooks for the client
      };
    }
    return config;
  },
};

export default nextConfig;
