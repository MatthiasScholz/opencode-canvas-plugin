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

<BaseNode color={COLORS.PROMPT} title="Promoting Action" icon="🚀">
  <textarea 
    class="nodrag" 
    bind:value={data.content} 
    placeholder="What should the AI do?"
  ></textarea>
  <button on:click={() => data.onExecute?.(data.id)}>Run Prompt</button>
</BaseNode>

<style>
  textarea { 
    width: 100%; height: 60px; background: #1c4532; color: white; 
    border: 1px solid #2f855a; border-radius: 4px; padding: 6px; 
    font-size: 0.8em; resize: none; outline: none; 
  }
  button { 
    width: 100%; background: #48bb78; color: #1a202c; border: none; 
    padding: 6px; border-radius: 4px; font-weight: bold; cursor: pointer; 
  }
</style>
