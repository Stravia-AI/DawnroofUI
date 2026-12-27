<script lang="ts" module>
import type { Snippet } from 'svelte'
import type { DraftGuard } from '../utils/draft-guard.svelte.js'

/** 显式提交的编辑会话。成功时由调用方关闭；校验和保存失败保留当前草稿。 */
export interface FormSheetProps {
  open: boolean
  /** 任务标题，如「编辑代理」。 */
  title: string
  /** 保存按钮文字。 */
  submitLabel?: string
  dirty?: boolean
  /** 提供时由守卫接管 dirty 和放弃确认。 */
  guard?: DraftGuard
  labels?: { cancel?: string; close?: string; discard?: string; discardDescription?: string; keepEditing?: string }
  description?: string
  width?: string
  /** 只有默认的首个可编辑控件不合适时才需要指定。 */
  initialFocus?: () => HTMLElement | null
  /** 取消、提交之前的次要操作。 */
  actions?: Snippet
  cancelLabel?: string
  /** 保存中：锁定提交、编辑与关闭。 */
  saving?: boolean
  /** 无可保存的改动时禁用保存。 */
  submitDisabled?: boolean
  /** 保存失败原因；Sheet 与输入保持打开。 */
  error?: string
  /** 保存按钮旁的影响说明，如「保存后所有会话都会退出」。 */
  footerNote?: string
  /** 提交：成功后由调用方关闭 Sheet。 */
  onsubmit?: () => void | Promise<void>
  /** 关闭（含取消、遮罩、Escape）后的回调，用于丢弃草稿。 */
  onclose?: () => void
  children: Snippet
}

const PRIMARY_CONTROL_SELECTOR = [
  'input:not([type="hidden"]):not([disabled])',
  'textarea:not([disabled])',
  'select:not([disabled])',
  '[role="radio"][aria-checked="true"]',
  '[role="combobox"]:not([disabled]):not([aria-disabled="true"])',
  '[role="switch"]:not([disabled]):not([aria-disabled="true"])',
].join(', ')

const FALLBACK_FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([type="hidden"]):not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

function isAutoFocusable(element: HTMLElement): boolean {
  if (element.closest('[data-slot="field-hint"], [hidden], [inert], [aria-hidden="true"]')) return false
  if (element.matches(':disabled, [disabled]') || element.getAttribute('aria-disabled') === 'true') return false
  if (element.tabIndex < 0) return false
  if (element.getClientRects().length === 0) return false
  const { visibility } = getComputedStyle(element)
  return visibility !== 'hidden' && visibility !== 'collapse'
}

function findInitialFocusTarget(container: HTMLElement): HTMLElement | null {
  for (const selector of [PRIMARY_CONTROL_SELECTOR, FALLBACK_FOCUSABLE_SELECTOR]) {
    for (const candidate of container.querySelectorAll(selector)) {
      if (candidate instanceof HTMLElement && isAutoFocusable(candidate)) return candidate
    }
  }
  return null
}
</script>

<script lang="ts">
import ConfirmDialog from './confirm-dialog.svelte'
import { tick, untrack } from 'svelte'

import * as Alert from '../ui/alert/index.js'
import { Button } from '../ui/button/index.js'
import * as Sheet from '../ui/sheet/index.js'
import { Spinner } from '../ui/spinner/index.js'

let {
  open = $bindable(),
  title,
  description,
  width = '32rem',
  dirty = false,
  guard,
  labels = {},
  initialFocus,
  actions,
  cancelLabel,
  submitLabel,
  saving = false,
  submitDisabled = false,
  error = '',
  footerNote,
  onsubmit,
  onclose,
  children,
}: FormSheetProps = $props()

const noteId = $props.id()
let content = $state<HTMLElement | null>(null)

let confirming = $state(false)
let submitting = $state(false)
const busy = $derived(saving || submitting || !!guard?.busy)
async function submit(event: SubmitEvent): Promise<void> {
  event.preventDefault()
  if (!open || busy || submitDisabled || !onsubmit) return
  submitting = true
  try {
    await onsubmit()
  } finally {
    submitting = false
  }
  await tick()
  if (!open || busy || !content) return
  const invalid = Array.from(content.querySelectorAll<HTMLElement>('[aria-invalid="true"]')).find(isAutoFocusable)
  if (invalid) invalid.focus()
  else if (error) content.querySelector('[role="alert"]')?.scrollIntoView({ block: 'nearest' })
}

// 仅在关闭边沿清理，不订阅共享守卫在抽屉外发起的确认。
let wasOpen = false
$effect(() => {
  if (wasOpen && !open) {
    confirming = false
    untrack(() => {
      if (guard?.confirming) guard.keepEditing()
    })
  }
  wasOpen = open
})

function request(next: boolean) {
  if (busy) return
  if (!next && guard) guard.request(() => apply(false))
  else if (!next && dirty) confirming = true
  else apply(next)
}

function apply(next: boolean): void {
  open = next
  if (!next) onclose?.()
}

// 默认初始焦点会落在首个字段的问号提示（field-hint）上，打开即弹出气泡并吞掉第一次 Escape。
function focusInitialControl(event: Event): void {
  if (!content) return
  const target = initialFocus?.() ?? findInitialFocusTarget(content)
  if (!target) return
  event.preventDefault()
  target.focus({ preventScroll: true })
}
</script>

<Sheet.Root bind:open={() => open, request}>
  <Sheet.Content
    bind:ref={content}
    side="right"
    {width}
    closeLabel={labels.close ?? 'Close'}
    locked={busy}
    onOpenAutoFocus={focusInitialControl}>
    <Sheet.Header class="border-b pr-12">
      <Sheet.Title>{title}</Sheet.Title>
      {#if description}<Sheet.Description>{description}</Sheet.Description>{/if}
    </Sheet.Header>
    <form class="route-overlay-form" onsubmit={submit} aria-busy={busy}>
      <div class="route-overlay-body dawnroof-scroll flex flex-col gap-4">
        <fieldset disabled={busy} class="flex min-w-0 flex-col gap-4 border-0 p-0">
          {@render children()}
        </fieldset>
        {#if error}
          <Alert.Root variant="destructive" role="alert">
            <Alert.Description>{error}</Alert.Description>
          </Alert.Root>
        {/if}
      </div>
      <Sheet.Footer>
        {@render actions?.()}
        {#if footerNote}<p id={noteId} class="me-auto min-w-0 flex-1 text-sm text-muted-foreground">
            {footerNote}
          </p>{/if}
        <Button type="button" variant="outline" disabled={busy} onclick={() => request(false)}>
          {cancelLabel ?? labels.cancel ?? 'Cancel'}
        </Button>
        {#if onsubmit && submitLabel}
        <Button
          type="submit"
          disabled={busy || submitDisabled}
          aria-busy={busy}
          aria-describedby={footerNote ? noteId : undefined}>
          {#if busy}<Spinner data-icon="inline-start" aria-hidden="true" />{/if}{submitLabel}
        </Button>
        {/if}
      </Sheet.Footer>
    </form>
  </Sheet.Content>
</Sheet.Root>

{#if open}
  <ConfirmDialog bind:open={() => guard?.confirming ?? confirming, (next) => {
    if (!guard) confirming = next
    else if (!next) guard.keepEditing()
  }} {busy} destructive
    title={labels.discard ?? 'Discard changes?'}
    description={labels.discardDescription ?? 'Unsaved changes will be lost.'}
    labels={{ cancel: labels.keepEditing ?? 'Keep editing', confirm: labels.discard ?? 'Discard' }}
    onConfirm={() => guard ? guard.confirmDiscard() : apply(false)} />
{/if}
