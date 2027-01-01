// 原生模态层负责焦点约束和背景不可交互，避免编辑器重挂载丢失选区和历史。
export function openEditorDialog(dialog: HTMLDialogElement, exit: () => void) {
  const previous = dialog.ownerDocument.activeElement
  function escape(event: KeyboardEvent) {
    if (event.key !== 'Escape') return
    // 不让外层 Sheet 同时关闭；查找栏等内部控件可以优先处理 Escape。
    event.stopPropagation()
    if (event.defaultPrevented || event.isComposing) return
    event.preventDefault()
    exit()
  }
  function cancel(event: Event) {
    event.preventDefault()
    exit()
  }
  dialog.showModal()
  dialog.addEventListener('keydown', escape)
  dialog.addEventListener('cancel', cancel)
  return () => {
    dialog.removeEventListener('keydown', escape)
    dialog.removeEventListener('cancel', cancel)
    dialog.close()
    if (previous?.isConnected && previous instanceof HTMLElement) previous.focus({ preventScroll: true })
  }
}
