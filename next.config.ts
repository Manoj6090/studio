
import type {NextConfig} from 'next';
// Removed: import path from 'path'; - No longer needed for this simplified fallback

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
      // by providing a fallback to `false`.
      config.resolve.fallback = {
        ...(config.resolve.fallback || {}), // Preserve other fallbacks if they exist
        async_hooks: false, // Explicitly set to false for client-side
      };
    }
    return config;
  },
};

export default nextConfig;
