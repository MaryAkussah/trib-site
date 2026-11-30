import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { defineConfig, type Connect } from 'vite'

/** Serve /gallery as gallery.html locally (Vercel does this via cleanUrls in vercel.json). */
const cleanUrls: Connect.NextHandleFunction = (req, _res, next) => {
  if (req.url === '/gallery' || req.url?.startsWith('/gallery?')) req.url = req.url.replace('/gallery', '/gallery.html')
  next()
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'clean-urls',
      configureServer: (server) => void server.middlewares.use(cleanUrls),
      configurePreviewServer: (server) => void server.middlewares.use(cleanUrls),
    },
  ],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        gallery: resolve(import.meta.dirname, 'gallery.html'),
      },
    },
  },
})
