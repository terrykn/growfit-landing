/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/mcp',
        destination: '/api/mcp',
      },
      {
        source: '/.well-known/oauth-protected-resource/:path+',
        destination: '/.well-known/oauth-protected-resource',
      },
    ]
  },
}

export default nextConfig
