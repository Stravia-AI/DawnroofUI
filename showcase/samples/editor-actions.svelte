<script lang="ts">
import EditorActions from '@dawnroof/ui/components/editor-actions'
import { Button } from '@dawnroof/ui/ui/button'
let done = $state(false)
</script>

<EditorActions>
  <Button variant="outline" onclick={() => done = false}>撤销</Button>
  <Button onclick={() => done = true}>{done ? '已保存' : '保存'}</Button>
</EditorActions>
