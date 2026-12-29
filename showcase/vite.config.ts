import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  root: import.meta.dirname,
  base: './',
  plugins: [svelte(), tailwindcss()],
  // 令牌仅在 :root 上声明。为样片复用同一组声明，不复制色值。
  css: { postcss: { plugins: [{
    postcssPlugin: 'showcase-swatches',
    Once(root) {
      root.walkRules(rule => {
        if (!rule.selector.startsWith(':root') || !/data-(palette|surface)/.test(rule.selector)) return
        rule.cloneAfter({ selector: rule.selectors.map(s => s.replace(':root.dark', '.dark .swatch').replace(':root', '.swatch')).join(', ') })
      })
    },
  }] } },
  resolve: {
    dedupe: ['svelte', 'bits-ui', 'mode-watcher', 'svelte-sonner'],
    alias: [
      { find: /^@dawnroof\/ui\/components\/(.+)$/, replacement: `${import.meta.dirname}/../src/components/$1.svelte` },
      { find: '@dawnroof/ui', replacement: `${import.meta.dirname}/../src` },
    ],
  },
  preview: { host: '100.64.0.17', port: 45817, strictPort: true },
})
