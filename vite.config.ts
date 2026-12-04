import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { readFileSync } from 'node:fs'

const packageJson = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf-8'))

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const umamiWebsiteId = (env.VITE_UMAMI_WEBSITE_ID || '').trim()

  return {
    plugins: [
      vue(),
      {
        name: 'umami-website-id-override',
        transformIndexHtml(html) {
          if (!umamiWebsiteId) return html
          const escapedId = umamiWebsiteId.replace(/["&<>]/g, '')
          return html.replace(/data-website-id="[^"]*"/, `data-website-id="${escapedId}"`)
        }
      }
    ],
    define: {
      __APP_VERSION__: JSON.stringify(packageJson.version)
    },
    base: '/', // 生产环境使用根路径
    build: {
      outDir: 'dist', // Cloudflare Pages 默认使用 dist 目录
      minify: 'esbuild', // 生产环境启用压缩
      sourcemap: false // 生产环境不生成 sourcemap
    }
  }
})
