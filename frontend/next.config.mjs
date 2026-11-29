/** @type {import('next').NextConfig} */

// Images uploaded through the admin panel are served by the CMS API.
const apiUrl = new URL(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000');

const nextConfig = {
  /* config options here */
  reactCompiler: true,
  images: {
    remotePatterns: [
      {
        protocol: apiUrl.protocol.replace(':', ''),
        hostname: apiUrl.hostname,
        port: apiUrl.port,
        pathname: '/uploads/**',
      },
    ],
  },
};


export default nextConfig;
