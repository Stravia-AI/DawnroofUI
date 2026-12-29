<script lang="ts">
import * as Field from '@dawnroof/ui/ui/field'
import { Input } from '@dawnroof/ui/ui/input'
</script>

<Field.Field>
  <Field.Label for="site">节点名称</Field.Label>
  <Input id="site" aria-invalid="true" aria-describedby="err" />
  <Field.Error id="err">名称不能为空</Field.Error>
</Field.Field>
