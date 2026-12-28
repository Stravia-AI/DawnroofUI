import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [svelte(), tailwindcss()],
  resolve: { dedupe: ['svelte'] },
  preview: { host: '100.64.0.17', port: 45817, strictPort: true },
})
