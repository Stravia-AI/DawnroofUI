<script lang="ts">
import { getShellContext } from '../src/utils/shell-context.js'
const shell = getShellContext()
</script>

<span data-mode={shell.host} data-main={shell.ownsMain} data-shortcuts={shell.ownsShortcuts}
  data-scoped={shell.scopeOverlays} data-portal={shell.portalTarget?.id} data-scroll={shell.scrollRoot?.id}></span>
