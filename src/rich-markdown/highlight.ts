import type { HighlighterCore } from 'shiki/core'

const grammars = {
  typescript: () => import('shiki/langs/typescript.mjs'),
  javascript: () => import('shiki/langs/javascript.mjs'),
  json: () => import('shiki/langs/json.mjs'),
  python: () => import('shiki/langs/python.mjs'),
  bash: () => import('shiki/langs/bash.mjs'),
  html: () => import('shiki/langs/html.mjs'),
  css: () => import('shiki/langs/css.mjs'),
  sql: () => import('shiki/langs/sql.mjs'),
}
const aliases = new Map([['ts', 'typescript'], ['js', 'javascript'], ['py', 'python'], ['sh', 'bash']])
// github-light 仅用于分类，不把主题原色写入页面。
const tones = new Map([
  ['#D73A49', 'text-brand font-medium'], ['#6F42C1', 'text-brand'], ['#032F62', 'text-success'],
  ['#005CC5', 'text-brand'], ['#E36209', 'text-warning'], ['#6A737D', 'text-muted-foreground italic'],
])
let core: Promise<HighlighterCore> | undefined
async function load() {
  const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
    import('shiki/core'), import('shiki/engine/javascript'),
  ])
  return createHighlighterCore({ engine: createJavaScriptRegexEngine(), themes: [import('shiki/themes/github-light.mjs')] })
}

export async function highlight(code: string, language: string) {
  const lang = aliases.get(language) ?? language
  if (!Object.hasOwn(grammars, lang) || code.length > 32_768) return null
  const highlighter = await (core ??= load())
  await highlighter.loadLanguage(grammars[lang as keyof typeof grammars]())
  return highlighter.codeToTokensBase(code, { lang, theme: 'github-light' }).map(line =>
    line.map(token => ({ text: token.content, tone: tones.get(token.color ?? '') })))
}
