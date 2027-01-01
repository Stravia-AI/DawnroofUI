import type { Snippet } from 'svelte'

export type FileTreeIconKind = 'markdown' | 'code' | 'python' | 'shell' | 'json' | 'text' | 'file'
export interface FileTreeItem {
  path: string
  pinned?: boolean
  dirty?: boolean
  badge?: string
  badgeTone?: 'default' | 'accent' | 'warning'
  icon?: FileTreeIconKind
  readonly?: boolean
  title?: string
}
export interface FileTreeProps {
  items: readonly FileTreeItem[]
  selected?: string
  onselect?: (path: string) => void
  filter?: string
  onfilterchange?: (value: string) => void
  showFilter?: boolean | 'auto'
  defaultExpanded?: boolean | readonly string[]
  header?: Snippet
  footer?: Snippet
  actions?: Snippet<[FileTreeItem]>
  ariaLabel?: string
  labels?: Partial<Record<'filterPlaceholder' | 'empty' | 'dirty' | 'pinned', string>>
}

export type EditorLanguage = 'markdown' | 'javascript' | 'json' | 'text'
export interface EditorFrameProps {
  height?: string
  minHeight?: string
  maxHeight?: string
  fill?: boolean
  expandable?: boolean
  expanded?: boolean
  onexpandedchange?: (expanded: boolean) => void
  labels?: Partial<Record<'expand' | 'exitExpand', string>>
}

export interface MarkdownSplitEditorProps extends EditorFrameProps {
  value?: string
  mode?: 'split' | 'edit' | 'preview'
  language?: EditorLanguage
  readOnly?: boolean
  preview?: Snippet<[string]>
  onchange?: (value: string) => void
  labels?: EditorFrameProps['labels'] &
    Partial<Record<'split' | 'edit' | 'preview' | 'characters' | 'readOnly' | 'editor', string>>
  phrases?: Record<string, string>
}

export interface TextDiffViewerProps extends EditorFrameProps {
  original: string
  modified: string
  mode?: 'split' | 'unified'
  wrap?: boolean
  collapse?: boolean
  leftTitle?: string
  rightTitle?: string
  showStats?: boolean
  labels?: EditorFrameProps['labels'] &
    Partial<Record<'split' | 'unified' | 'wrap' | 'collapse' | 'added' | 'removed', string>>
  phrases?: Record<string, string>
}

export type StepStatus = 'pending' | 'current' | 'completed' | 'error' | 'disabled'
export interface WizardStep {
  label: string
  status?: StepStatus
}
export interface StepWizardProps {
  steps: readonly WizardStep[]
  currentStep: number
  onstepchange: (index: number) => void
  content: Snippet<[number, WizardStep]>
  footer?: Snippet<[number, WizardStep]>
  ariaLabel?: string
  labels?: Partial<Record<StepStatus, string>>
}
