<script lang="ts">
import EditorActions from '@dawnroof/ui/components/editor-actions'
import { Button } from '@dawnroof/ui/ui/button'
import { Checkbox } from '@dawnroof/ui/ui/checkbox'
const sites = ['上海', '杭州', '成都', '广州', '苏州', '南京', '深圳']
const initial = sites.map(() => false)
let saved = $state(initial)
let draft = $state([...initial])
let dirty = $derived(draft.some((checked, i) => checked !== saved[i]))
</script>

<div class="dawnroof-scroll h-64 overflow-y-auto rounded-lg border px-4">
  <div class="grid gap-3 pt-4">
    {#each sites as site, i}
      <label class="inline-flex w-fit items-center gap-2"><Checkbox bind:checked={draft[i]} />同步{site}站点</label>
    {/each}
    <EditorActions>
      <Button variant="outline" disabled={!dirty} onclick={() => draft = [...saved]}>撤销</Button>
      <Button disabled={!dirty} onclick={() => saved = [...draft]}>保存</Button>
    </EditorActions>
  </div>
</div>
