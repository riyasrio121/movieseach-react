import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: '/movieseach-react/',
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  build: {
    rollupOptions: {
      input: 'template.html',
    },
  },
  plugins: [
    react(),
    {
      name: 'gh-pages-main-root',
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          const url = req.url?.split('?')[0]
          if (url === '/movieseach-react/' || url === '/movieseach-react/index.html') {
            const raw = fs.readFileSync(path.resolve('template.html'), 'utf-8')
            const html = await server.transformIndexHtml(req.url, raw)
            res.statusCode = 200
            res.setHeader('Content-Type', 'text/html')
            res.end(html)
            return
          }
          next()
        })
      },
      closeBundle() {
        const distDir = path.resolve('dist')
        const builtHtml = path.join(distDir, 'template.html')
        if (!fs.existsSync(builtHtml)) return

        fs.copyFileSync(builtHtml, path.join(distDir, 'index.html'))
        fs.copyFileSync(builtHtml, path.resolve('index.html'))

        const rootAssets = path.resolve('assets')
        fs.rmSync(rootAssets, { recursive: true, force: true })
        fs.cpSync(path.join(distDir, 'assets'), rootAssets, { recursive: true })

        for (const file of ['favicon.svg', 'icons.svg']) {
          const srcFile = path.join(distDir, file)
          if (fs.existsSync(srcFile)) {
            fs.copyFileSync(srcFile, path.resolve(file))
          }
        }
      },
    },
  ],
})
