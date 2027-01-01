import { EditorState } from '@codemirror/state'
import { EditorView, lineNumbers } from '@codemirror/view'

export function editorBase(readOnly: boolean, phrases?: Record<string, string>) {
  return [
    lineNumbers(),
    EditorState.readOnly.of(readOnly),
    EditorView.editable.of(!readOnly),
    EditorState.phrases.of({
      Find: '查找',
      Replace: '替换为',
      next: '下一处',
      previous: '上一处',
      all: '全选',
      'match case': '区分大小写',
      regexp: '正则',
      'by word': '全词',
      replace: '替换',
      'replace all': '全部替换',
      close: '关闭',
      '$ unchanged lines': '$ 行未变更',
      '$ more lines': '另有 $ 行',
      ...phrases,
    }),
    readOnly ? EditorView.contentAttributes.of({ tabindex: '0', 'aria-readonly': 'true' }) : [],
    theme,
  ]
}

const theme = EditorView.theme({
  '&': { color: 'var(--foreground)', background: 'var(--card)', fontSize: '.875rem' },
  '&.cm-focused': { outline: '2px solid var(--ring)', outlineOffset: '-2px' },
  '.cm-scroller': { fontFamily: 'var(--font-mono, monospace)', lineHeight: '1.65' },
  '.cm-content': { caretColor: 'var(--brand)' },
  '.cm-gutters, .cm-panels': {
    background: 'var(--muted)',
    color: 'var(--muted-foreground)',
    borderColor: 'var(--border)',
  },
  '.cm-panel input, .cm-panel button': {
    background: 'var(--card)',
    borderColor: 'var(--border)',
    color: 'var(--foreground)',
  },
  '.cm-searchMatch, .cm-collapsedLines': { color: 'var(--brand)', background: 'var(--brand-soft)' },
  '.cm-searchMatch-selected': { outline: '1px solid var(--brand)' },
  '&.cm-merge-a .cm-changedLine, .cm-deletedChunk': { background: 'var(--destructive-soft)' },
  '&.cm-merge-b .cm-changedLine': { background: 'var(--success-soft)' },
  '&.cm-merge-a .cm-changedText, .cm-deletedChunk .cm-deletedText': { background: 'var(--destructive-border)' },
  '&.cm-merge-b .cm-changedText': { background: 'var(--success-border)' },
  '&.cm-merge-a .cm-changedLineGutter, .cm-deletedLineGutter': { background: 'var(--destructive)' },
  '&.cm-merge-b .cm-changedLineGutter': { background: 'var(--success)' },
})
