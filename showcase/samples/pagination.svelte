<script lang="ts">
import * as Pagination from '@dawnroof/ui/ui/pagination'
let page = $state(1)
</script>

<Pagination.Root count={50} bind:page>
  <Pagination.Previous label="上一页" />
  {page} / 5
  <Pagination.Next label="下一页" />
</Pagination.Root>
