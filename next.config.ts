
import type {NextConfig} from 'next';
import path from 'path'; // Import the 'path' module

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
      // by providing a fallback to an explicit stub file.
      config.resolve.fallback = {
        ...(config.resolve.fallback || {}), // Preserve other fallbacks if they exist
        async_hooks: path.resolve(__dirname, 'src/lib/async-hooks-stub.js'),
      };
    }
    return config;
  },
};

export default nextConfig;
