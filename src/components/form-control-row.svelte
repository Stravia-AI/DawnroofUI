<script lang="ts">
import type { Snippet } from 'svelte'

import * as Field from '../ui/field/index.js'

interface Props {
  label: string
  /** 控件的 id，label 的 `for`。 */
  labelFor: string
  /** 可选解释，只在 label 右侧问号提示中出现。 */
  hint?: string
  hintLabel?: string
  /** 标题行右侧的轻量操作或计数（如「管理 · 新建」）。 */
  headerAction?: Snippet
  /** Select 触发器或 SearchCombobox；占满所在列。 */
  children: Snippet
  /** 控件下方的禁用原因或次要动作。 */
  below?: Snippet
}

let { label, labelFor, hint, hintLabel, headerAction, children, below }: Props = $props()
</script>

<!-- 表单控件行：label 在上、控件占满所在列，同列各行共用同一条左右边缘；位于 SettingsSection 面板内时自动对齐内边距与 1px 分隔线。 -->
<div
  data-slot="form-control-row"
  class="flex min-w-0 flex-col gap-1.5 in-data-[slot=settings-section-panel]:px-(--settings-row-inset,0px) in-data-[slot=settings-section-panel]:py-2.5 [[data-slot=form-control-row]+&]:border-t [[data-slot=form-control-row]+&]:border-border/60 [[data-slot=setting-row]+&]:border-t [[data-slot=setting-row]+&]:border-border/60">
  <div class="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1">
    <Field.FieldLabel for={labelFor} {hint} {hintLabel}>{label}</Field.FieldLabel>
    {#if headerAction}
      <div class="ms-auto flex min-w-0 flex-wrap items-center gap-1.5 text-xs">{@render headerAction()}</div>
    {/if}
  </div>
  <div data-slot="form-control" class="w-full min-w-0">
    {@render children()}
  </div>
  {#if below}
    <div class="flex min-w-0 flex-col gap-1.5">{@render below()}</div>
  {/if}
</div>
