<script lang="ts">
import { InlineSettingInput } from '@dawnroof/ui'
let value = $state('上海一站')
</script>

<InlineSettingInput label="名称" bind:value onSave={next => next.trim()}
  validate={text => text.trim() ? null : '名称不能为空'} saveLabel="保存" savedLabel="已保存" cancelLabel="取消" />
