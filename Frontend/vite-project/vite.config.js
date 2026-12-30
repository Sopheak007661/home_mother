import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  let apiOrigin = ''
  if (env.VITE_API_URL) {
    try {
      apiOrigin = new URL(env.VITE_API_URL).origin
    } catch {
      apiOrigin = ''
    }
  }
  const apiOriginPattern = apiOrigin ? new RegExp(`^${escapeRegExp(apiOrigin)}(?:/|$)`) : null

function staleDevCleanupPlugin() {
  return {
    name: 'stale-dev-cleanup',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url || ''
        if (url.startsWith('/dev-sw.js')) {
          res.statusCode = 200
          res.setHeader('Content-Type', 'application/javascript; charset=utf-8')
          res.setHeader('Cache-Control', 'no-store')
          res.end(
            "self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>{e.waitUntil(self.registration.unregister())});"
          )
          return
        }
        if (url.includes('index.html?html-proxy')) {
          res.statusCode = 200
          res.setHeader('Content-Type', 'application/javascript; charset=utf-8')
          res.setHeader('Cache-Control', 'no-store')
          res.end('// stale dev html-proxy ignored\n')
          return
        }
        next()
      })
    },
  }
}

  return {
    devtools: false,
    plugins: [
      staleDevCleanupPlugin(),
      tailwindcss(),
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [],
        manifest: {
          id: '/',
          name: 'ប្រព័ន្ធវិក្កយបត្រដឹកជញ្ជូន',
          short_name: 'វិក្កយបត្រ',
          description: 'ប្រព័ន្ធគ្រប់គ្រងវិក្កយបត្រដឹកជញ្ជូនឡានទំនិញ និងរបាយការណ៍។',
          lang: 'km',
          theme_color: '#0F766E',
          background_color: '#0B1120',
          display: 'standalone',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
          navigateFallbackDenylist: [/^\/api\//, /^\/sanctum\//, /\/qr-codes\//],
          runtimeCaching: [
            // Cache public versioned app logo icons so installed PWAs display them offline while picking up updates online.
            {
              urlPattern: ({ url }) => url.pathname.startsWith('/api/branding/logo/'),
              handler: 'NetworkFirst',
              options: {
                cacheName: 'branding-logo-cache',
                expiration: {
                  maxEntries: 12,
                  maxAgeSeconds: 60 * 60 * 24 * 7,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            // Never cache API responses, auth cookies, or private QR code images (same-origin or cross-origin VITE_API_URL).
            ...(apiOriginPattern
              ? [
                  {
                    urlPattern: apiOriginPattern,
                    handler: 'NetworkOnly',
                  },
                ]
              : []),
            {
              urlPattern: ({ url }) =>
                url.pathname.startsWith('/api/') ||
                url.pathname.startsWith('/sanctum/') ||
                url.pathname.includes('/qr-codes/'),
              handler: 'NetworkOnly',
            },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gstatic-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
        '/sanctum': {
          target: 'http://127.0.0.1:8000',
          changeOrigin: true,
        },
      },
    },
  }
})
