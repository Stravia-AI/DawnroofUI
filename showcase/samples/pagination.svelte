<script lang="ts">
import * as Pagination from '@dawnroof/ui/ui/pagination'
let page = $state(1)
</script>

<Pagination.Root count={50} bind:page>
  <Pagination.Content>
    <Pagination.Item><Pagination.Previous label="上一页" /></Pagination.Item>
    <Pagination.Item class="px-2 tabular-nums">{page} / 5</Pagination.Item>
    <Pagination.Item><Pagination.Next label="下一页" /></Pagination.Item>
  </Pagination.Content>
</Pagination.Root>
