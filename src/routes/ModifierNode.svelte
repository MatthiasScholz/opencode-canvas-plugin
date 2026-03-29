<script lang="ts">
  import BaseNode from './BaseNode.svelte';
  import { COLORS } from '$lib/constants.js';
  import type { ModifierNodeData } from '$lib/types.js';

  export let id: string;
  export let data: ModifierNodeData;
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

<BaseNode color={COLORS.MODIFIER} title="System {data.modifierType}" icon="⚙️">
  <div class="modifier-content">
    {data.content}
  </div>
</BaseNode>

<style>
  .modifier-content {
    padding: 6px; font-size: 0.8em; font-family: monospace;
    background: #1a202c; color: #fbd38d; border-radius: 4px;
  }
</style>
