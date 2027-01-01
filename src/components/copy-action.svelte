<script lang="ts">
import type { ComponentProps } from 'svelte'
import CopyAction from '../internal/copy-action.svelte'

let props: ComponentProps<typeof CopyAction> = $props()
</script>

<CopyAction {...props} />
