<script lang="ts">
import type { AccountChoice } from './identity-types.js'
import type { Snippet } from 'svelte'
import { Badge } from '../ui/badge/index.js'
import { Button } from '../ui/button/index.js'
import { Card } from '../ui/card/index.js'

interface Props {
  provider: string
  identifier: string
  embedded?: boolean
  verified?: boolean
  value?: AccountChoice
  disabled?: boolean
  linkContent?: Snippet
  createContent?: Snippet
  onCancel: () => void
  onConfirm: (choice: AccountChoice) => void
  labels?: Partial<Record<'verified' | 'choice' | 'link' | 'create' | 'cancel' | 'confirm', string>>
}
let { provider, identifier, embedded = false, verified, value = $bindable('link'), disabled, linkContent, createContent,
  onCancel, onConfirm, labels = {} }: Props = $props()
const id = $props.id()
</script>

{#snippet content()}
  <div>
    <div class="flex flex-wrap items-center gap-2 font-medium">{provider}
      {#if verified}<Badge variant="success">{labels.verified ?? 'Verified'}</Badge>{/if}
    </div>
    <p class="mt-1 text-muted-foreground">{identifier}</p>
  </div>
  <fieldset class="grid gap-2" {disabled}>
    <legend class="sr-only">{labels.choice ?? 'Choose an account'}</legend>
    {#each ['link', 'create'] as option}
      <label class="flex items-center gap-3 rounded-lg border p-3 font-medium has-checked:border-brand has-checked:bg-brand-soft has-enabled:cursor-pointer">
        <input type="radio" name={id} value={option} bind:group={value} class="accent-brand" />
        {option === 'link' ? labels.link ?? 'Link existing account' : labels.create ?? 'Create new account'}
      </label>
    {/each}
  </fieldset>
  {#if value === 'link'}{@render linkContent?.()}{:else}{@render createContent?.()}{/if}
  <div class="flex flex-wrap justify-end gap-2">
    <Button type="button" variant="ghost" onclick={onCancel}>{labels.cancel ?? 'Cancel'}</Button>
    <Button type="button" {disabled} onclick={() => onConfirm(value)}>{labels.confirm ?? 'Continue'}</Button>
  </div>
{/snippet}

{#if embedded}
  <div class="flex flex-col gap-4 text-sm wrap-anywhere">{@render content()}</div>
{:else}
  <Card class="px-4 wrap-anywhere">{@render content()}</Card>
{/if}
