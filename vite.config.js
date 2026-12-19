import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// base: './' lets the built game run from any folder (e.g. itch.io upload)
export default defineConfig({
  plugins: [vue()],
  base: './',
})
