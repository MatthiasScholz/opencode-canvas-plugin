<script lang="ts">
  import BaseNode from './BaseNode.svelte';
  import { COLORS } from '$lib/constants.js';
  import type { FileNodeData } from '$lib/types.js';

  export let id: string;
  export let data: FileNodeData;
  export let selected: boolean;
  export let dragging: boolean;
  export let draggable: boolean;
  export let selectable: boolean;
  export let deletable: boolean;
  export let type: string;
  export let zIndex: number;
  export let isConnectable: boolean;
  export let positionAbsoluteX: number;
  export let positionAbsoluteY: number;
</script>

<BaseNode color={COLORS.DEFAULT} title={data.filename} icon="📄">
  <div class="file-content">
    {data.content.substring(0, 150)}{data.content.length > 150 ? '...' : ''}
  </div>
</BaseNode>

<style>
  .file-content {
    padding: 6px; font-size: 0.75em; font-family: monospace;
    background: #1a202c; color: #a0aec0; border-radius: 4px;
    max-height: 100px; overflow: hidden; white-space: pre-wrap;
  }
</style>
