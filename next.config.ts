import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Pede aos buscadores para não indexar e impede abrir o painel dentro de outro site.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'no-referrer' },
        ],
      },
    ]
  },
}

export default nextConfig
