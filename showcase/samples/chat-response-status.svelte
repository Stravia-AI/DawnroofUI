<script lang="ts">
import { ChatResponseStatus } from '@dawnroof/ui'
let failed = $state(true)
</script>

<ChatResponseStatus state={failed ? 'error' : 'done'} elapsedMs={3400} onretry={() => failed = false} />
