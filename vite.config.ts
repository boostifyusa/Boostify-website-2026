import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import Sitemap from 'vite-plugin-sitemap'
import { blogPosts } from './src/data/posts'

const dynamicRoutes = [
  ...Object.keys(blogPosts).map(slug => `/blog/${slug}`),
  // Static Routes
  '/blog',
  '/services',
  '/web-design',
  '/local-seo',
  '/fresno-seo',
  '/local-marketing',
  '/maintenance',
  '/website-maintenance-small-business',
  '/website-maintenance-cost',
  '/manufacturing-website-design',
  '/about',
  '/contact',
  '/work',
  '/privacy',
  '/terms',
  '/sms',
  '/app-development',
  '/ai-automation',
  '/seo-audit',
  '/sitemap',
  '/links',
  '/clovis-web-design',
  '/visalia-web-design',
  '/madera-marketing-agency',
  '/hanford-marketing-agency',
  '/merced-marketing-agency',
  '/tulare-marketing-agency',
  '/sanger-marketing-agency',
  '/modesto-web-design',
  // Table Mountain 2026 QR landing flow — must be prerendered so the server
  // returns 200 (not a soft-404) when the QR is scanned directly.
  '/check',
  '/check/consult',
  '/check/appointment',
  '/check/audit',
  // Google Ads landing page: prerendered so it returns 200; dropped from the
  // final sitemap by clean-sitemap.js (noindex).
  '/lp/web-design',
  // Spanish Google Ads landing page, same treatment.
  '/lp/diseno-web'
]

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    Sitemap({
      hostname: 'https://boostifyusa.com',
      dynamicRoutes,
      exclude: ['/404', '/campaign'],
      // Compact <loc> values. The readable format padded every URL with
      // newlines and spaces. scripts/clean-sitemap.js prunes the file after
      // prerender (prerender reads its route list from this sitemap).
      readable: false,
      generateRobotsTxt: false,
    })
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'framer-motion': ['framer-motion'],
          'ui-vendor': ['lucide-react']
        }
      }
    }
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false,
      }
    }
  }
})
