<script lang="ts">
import { ChatBranchPager } from '@dawnroof/ui'
let index = $state(1)
</script>

<ChatBranchPager {index} count={3} onchange={next => index = next} />
