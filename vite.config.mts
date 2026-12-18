import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'
import { fileURLToPath, URL } from 'url'
import { VitePWA } from 'vite-plugin-pwa'
import pkg from './package.json' with { type: 'json' }

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    VitePWA({
      disable: process.env.NODE_ENV === 'development',
      registerType: 'autoUpdate',
      manifest: {
        name: 'Inversion Companion',
        short_name: 'Inversion',
        description: 'Character builder, sheet and rules compendium for the Inversion RPG',
        theme_color: '#1b1530',
        background_color: '#1b1530',
        display: 'standalone',
        scope: '/',
        start_url: '/',
        orientation: 'natural',
        categories: ['games', 'utilities'],
        icons: [
          { src: '/icons/icon.svg', sizes: 'any', type: 'image/svg+xml' },
          { src: '/icons/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 8 * 1024 ** 2,
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        navigateFallback: '/index.html',
      },
    }),
    vue(),
    vuetify({ autoImport: true }),
    {
      name: 'strip-legacy-fonts',
      generateBundle(_options, bundle) {
        for (const key of Object.keys(bundle)) {
          if (/materialdesignicons.*\.(eot|ttf|woff)$/.test(key)) {
            delete bundle[key]
          }
        }
      },
    },
  ],
  build: {
    target: 'esnext',
    sourcemap: process.env.NODE_ENV !== 'production',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/vuetify')) return 'vuetify'
          if (id.includes('/src/data/generated/')) return 'rules-data'
          if (id.includes('node_modules/')) return 'vendor'
        },
      },
    },
  },
  resolve: {
    alias: [{ find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) }],
    extensions: ['.mjs', '.js', '.ts', '.json', '.vue'],
  },
  define: {
    APP_VERSION: JSON.stringify(pkg.version),
  },
  test: {
    globals: true,
    environment: 'happy-dom',
    include: ['src/**/*.spec.ts'],
    server: {
      deps: { inline: ['vuetify'] },
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/rules/**/*.ts', 'src/data/**/*.ts', 'src/io/**/*.ts'],
      exclude: ['src/**/*.spec.ts'],
    },
  },
})
