<script lang="ts">
import { Toaster } from '@dawnroof/ui/ui/sonner'
import { toast } from 'svelte-sonner'
import { Button } from '@dawnroof/ui/ui/button'
</script>

<Toaster />
<Button class="w-fit" onclick={() => toast.success('设置已保存')}>测试通知</Button>
