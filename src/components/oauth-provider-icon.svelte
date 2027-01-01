<script lang="ts">
import type { OAuthProviderItem } from './identity-types.js'
import { cn } from '../utils/utils.js'

let { icon, class: className }: { icon?: OAuthProviderItem['icon']; class?: string } = $props()
</script>

<svg aria-hidden="true" class={cn('size-5 shrink-0', className)} viewBox="0 0 24 24" fill="currentColor">
  {#if icon === 'wechat'}
    <path fill-rule="evenodd" d="M16.8 8.1C15.8 5 12.7 3 9 3 4.3 3 .5 6.1.5 10c0 2.2 1.2 4.2 3.3 5.5L3 18.3l3.1-1.7q1.1.4 2.3.4a7 7 0 0 1-.3-2c0-3.8 3.8-7 8.7-6.9ZM5 8a1.1 1.1 0 1 0 2.2 0A1.1 1.1 0 1 0 5 8Zm5.8 0A1.1 1.1 0 1 0 13 8a1.1 1.1 0 1 0-2.2 0Z" />
    <path fill-rule="evenodd" d="M23.5 15c0-3.3-3.2-5.9-7.1-5.9S9.3 11.7 9.3 15s3.2 5.9 7.1 5.9q1.2 0 2.4-.4l2.6 1.4-.7-2.3c1.7-1.1 2.8-2.7 2.8-4.6Zm-10.4-1.6a1 1 0 1 0 2 0 1 1 0 1 0-2 0Zm4.7 0a1 1 0 1 0 2 0 1 1 0 1 0-2 0Z" />
  {:else if icon === 'qq'}
    <path fill-rule="evenodd" d="M12 1C7.7 1 5.3 4.5 5.3 9l-.8 2.5C1 17.1 2.1 20.2 5 16.4q.6 1.9 2.1 3.1C2 21.8 7 24 12 22c5 2 10-.2 4.9-2.5q1.5-1.2 2.1-3.1c2.9 3.8 4 .7.5-4.9L18.7 9C18.7 4.5 16.3 1 12 1ZM8.8 7a1.2 2 0 1 0 2.4 0 1.2 2 0 1 0-2.4 0Zm4 0a1.2 2 0 1 0 2.4 0 1.2 2 0 1 0-2.4 0Zm-4.6 3.6q3.8-2.1 7.6 0-3.8 2.2-7.6 0Zm-1.3 2.6q5.1 1.6 10.2 0c-.6 8.7-9.6 8.7-10.2 0Z" />
  {:else if icon === 'alipay'}
    <path fill-rule="evenodd" d="M6 1.5h12A4.5 4.5 0 0 1 22.5 6v10.3q-4.5-1.3-7.6-2.5a20 20 0 0 0 2.2-5.1h-5V7.1h6.2V5.8h-6.2V3.4H9.5v2.4H3.9v1.3h5.6v1.6H4.8V10h9.3q-.5 1.6-1.3 3c-13.5-4.3-12.4 7.2-6 7.2 2.9 0 5.1-1.6 6.9-4l8.6 4A4.5 4.5 0 0 1 18 22.5H6A4.5 4.5 0 0 1 1.5 18V6A4.5 4.5 0 0 1 6 1.5ZM11.6 15.2c-9.6-4.7-10 3.2-5 3.2q2.7 0 5-3.2Z" />
  {:else if icon === 'microsoft'}
    <path d="M2 2h9v9H2zm11 0h9v9h-9zM2 13h9v9H2zm11 0h9v9h-9z" />
  {:else if icon === 'google'}
    <path d="M22.4 10.1H12v4.1h5.9c-.6 2.6-2.8 4.1-5.9 4.1a6.3 6.3 0 1 1 4.3-10.9l3.1-3.1A10.7 10.7 0 1 0 12 22.7c6.5 0 10.6-4.5 10.6-10.5q0-1.1-.2-2.1Z" />
  {:else if icon === 'github'}
    <path d="M12 1a11 11 0 0 0-3.5 21.4c.6.2.8-.2.8-.5V20c-3.1.7-3.8-1.3-3.8-1.3-.5-1.3-1.2-1.6-1.2-1.6-.9-.6.1-.6.1-.6 1.1.1 1.7 1.2 1.7 1.2 1 1.7 2.6 1.2 3.2.9.1-.7.4-1.2.7-1.5-2.5-.3-5.1-1.2-5.1-5.5 0-1.2.4-2.2 1.2-3-.1-.3-.5-1.4.1-3 0 0 .9-.3 3.1 1a11 11 0 0 1 5.5 0c2.1-1.3 3-1 3-1 .6 1.6.2 2.7.1 3 .8.8 1.2 1.8 1.2 3 0 4.3-2.6 5.2-5.1 5.5.4.4.8 1.1.8 2.1v2.7c0 .3.2.7.8.5A11 11 0 0 0 12 1Z" />
  {:else}
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 2 3.5 5.5V11q0 7 8.5 11 8.5-4 8.5-11V5.5Z" />
      {#if icon === 'oidc'}<path d="m8.5 11.8 2.4 2.4 4.8-5" />{/if}
    </g>
  {/if}
</svg>
