<script lang="ts">
import StatusIndicator from '@dawnroof/ui/components/status-indicator'
</script>

<div class="flex flex-wrap gap-4">
  <StatusIndicator label="在线" tone="healthy" />
  <StatusIndicator label="延迟" tone="warning" />
  <StatusIndicator label="离线" tone="error" />
</div>
