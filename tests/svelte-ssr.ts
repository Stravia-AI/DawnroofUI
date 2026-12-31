import { plugin } from 'bun'
import { compile, compileModule } from 'svelte/compiler'

// Bun 不处理 Svelte 的组件和 runes，服务端渲染也需要编译 Bits UI 的 .svelte.js。
plugin({
  name: 'svelte-ssr',
  setup(build) {
    const ts = new Bun.Transpiler({ loader: 'ts' })
    build.onLoad({ filter: /\.svelte(\.[jt]s)?$/ }, async ({ path }) => {
      const text = await Bun.file(path).text()
      const options = { filename: path, generate: 'server' } as const
      const result = path.endsWith('.svelte')
        ? compile(text, { ...options, css: 'injected' })
        : compileModule(path.endsWith('.ts') ? ts.transformSync(text) : text, options)
      return { contents: result.js.code, loader: 'ts' }
    })
  },
})
