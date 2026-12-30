<script lang="ts">
import { cn } from '../utils/utils.js'
import type { ComponentProps, Snippet } from 'svelte'
import CopyAction from '../internal/copy-action.svelte'
import { isQrDataUrl } from '../internal/qr-data-url.js'
import { Button } from '../ui/button/index.js'
import { OtpInput } from '../ui/otp-input/index.js'
import RecoveryCodesStub from './recovery-codes-stub.svelte'
import RequestFailure from './request-failure.svelte'
import SecretInput from './secret-input.svelte'

interface Props {
  class?: string
  qrDataUrl?: string
  qr?: Snippet
  qrAlt?: string
  secret: string
  secretLabel?: string
  showLabel?: string
  hideLabel?: string
  copyLabel?: string
  copiedLabel?: string
  copyErrorLabel?: string
  onCopied?: () => void
  onCopyError?: (error: unknown) => void
  code?: string
  codeLabel?: string
  digitLabel?: ComponentProps<typeof OtpInput>['digitLabel']
  submitLabel?: string
  autoSubmit?: boolean
  submitting?: boolean
  disabled?: boolean
  error?: string
  onSubmit: (code: string) => unknown
  recoveryCodes?: readonly string[]
  recoveryProps?: Omit<ComponentProps<typeof RecoveryCodesStub>, 'codes' | 'confirmed'>
  confirmed?: boolean
}

let {
  qrDataUrl, qr, qrAlt = 'Scan with your authenticator app', secret, secretLabel = 'Setup key',
  showLabel, hideLabel, copyLabel = 'Copy key', copiedLabel, copyErrorLabel, onCopied, onCopyError,
  class: className,
  code = $bindable(''), codeLabel = 'Verification code', digitLabel, submitLabel = 'Verify',
  autoSubmit = true, submitting = false, disabled, error, onSubmit,
  recoveryCodes, recoveryProps, confirmed = $bindable(false),
}: Props = $props()
const id = $props.id()
const locked = $derived(disabled || submitting)
const canSubmit = (next: string) => !locked && /^\d{6}$/.test(next)
const ready = $derived(canSubmit(code))
</script>

<div class={cn('grid min-w-0 max-w-sm gap-5', className)}>
  {#if recoveryCodes?.length}
    <RecoveryCodesStub {...recoveryProps} codes={recoveryCodes} bind:confirmed />
  {:else}
    {#if qr}
      <div class="mx-auto max-w-full">{@render qr()}</div>
    {:else if isQrDataUrl(qrDataUrl)}
      <img class="mx-auto size-40 rounded-lg bg-white p-2 shadow-card" alt={qrAlt} src={qrDataUrl} />
    {/if}
    <div class="grid gap-2">
      <label class="text-sm font-medium" for={id}>{secretLabel}</label>
      <SecretInput {id} readonly autocomplete="off" value={secret} resetKey={secret} {showLabel} {hideLabel}>
        {#snippet actions()}
          <CopyAction inline text={secret} {copyLabel} {copiedLabel} {copyErrorLabel} {onCopied} {onCopyError} />
        {/snippet}
      </SecretInput>
    </div>
    <form class="grid gap-4" aria-busy={submitting} onsubmit={(event) => {
      event.preventDefault()
      if (ready) onSubmit(code)
    }}>
      <div class="grid gap-2">
        <span class="text-sm font-medium">{codeLabel}</span>
        <OtpInput bind:value={code} ariaLabel={codeLabel} {digitLabel} invalid={!!error} disabled={locked}
          onComplete={(next) => {
            if (autoSubmit && canSubmit(next)) onSubmit(next)
          }} />
      </div>
      {#if error}<RequestFailure message={error} />{/if}
      <Button type="submit" size="lg" disabled={!ready}>{submitLabel}</Button>
    </form>
  {/if}
</div>
