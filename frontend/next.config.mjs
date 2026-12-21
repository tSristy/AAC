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

  // Proxy the admin API through the website's own domain. The browser then talks to
  // one origin only, so it no longer sends a CORS preflight before every admin request,
  // and the login cookie is first-party.
  async rewrites() {
    return [
      {
        source: '/api/admin/:path*',
        destination: `${apiUrl.origin}/api/admin/:path*`,
      },
      {
        source: '/api/auth/:path*',
        destination: `${apiUrl.origin}/api/auth/:path*`,
      },
    ];
  },
};

export default nextConfig;