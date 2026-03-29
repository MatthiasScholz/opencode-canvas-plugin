<script lang="ts">
  import BaseNode from './BaseNode.svelte';
  import { COLORS } from '$lib/constants.js';
  import type { CanvasNodeData } from '$lib/types.js';

  export let id: string;
  export let data: CanvasNodeData;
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

<BaseNode color={COLORS.CONTEXT} title="Guiding Context" icon="🧭">
  <textarea 
    class="nodrag" 
    bind:value={data.content} 
    placeholder="Add context or rules here..."
  ></textarea>
</BaseNode>

<style>
  textarea { 
    width: 100%; height: 80px; background: #1a202c; color: #e2e8f0; 
    border: 1px solid #4a5568; border-radius: 4px; padding: 6px; 
    font-size: 0.8em; resize: none; outline: none; 
  }
  textarea:focus { border-color: #ed8936; }
</style>
