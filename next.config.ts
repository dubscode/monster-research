import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.public.blob.vercel-storage.com' }
    ]
  },
  redirects: async () => [
    {
      // Links to one monster, shared before the game took the home page.
      source: '/',
      has: [{ type: 'query', key: 'slide' }],
      destination: '/monsters',
      permanent: true
    }
  ]
};

export default nextConfig;
