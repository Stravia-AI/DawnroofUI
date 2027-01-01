import type { Component } from 'svelte'
import { entries } from './registry'

const views = import.meta.glob<Component>('./samples/*.svelte', { eager: true, import: 'default' })
const sources = import.meta.glob<string>('./samples/*.svelte', { eager: true, query: '?raw', import: 'default' })
export const docs = entries.map(entry => {
  const file = `./samples/${entry.id}.svelte`
  const code = sources[file].trim()
  const statement = code.split('\n')[1].trim()
  const full = ['app-shell', 'shell-embed-host', 'top-nav-shell', 'explorer-shell', 'mobile-shell', 'auth-shell', 'split-inspector', 'sidebar', 'chat-stream-dock'].includes(entry.id)
  return { ...entry, full, code, statement, View: views[file], href: `#/components/${entry.id}` }
})
export type Doc = typeof docs[number]
export const groups = [...new Set(docs.map(doc => doc.group))]
