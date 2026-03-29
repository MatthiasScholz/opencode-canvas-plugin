<script lang="ts">
  import { Handle, Position } from '@xyflow/svelte';
  
  export let color: string = '#4a90e2';
  export let title: string = '';
  export let icon: string = '';
</script>

<div class="base-node" style="border-color: {color}">
  <Handle type="target" position={Position.Top} />
  
  {#if title}
    <div class="node-header" style="color: {color}">
      <strong>{icon} {title}</strong>
    </div>
  {/if}
  
  <div class="node-content">
    <slot></slot>
  </div>
  
  <Handle type="source" position={Position.Bottom} />
</div>

<style>
  .base-node {
    background: #2d3748;
    border: 2px solid;
    border-radius: 8px;
    padding: 12px;
    min-width: 220px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
  }
  .node-header {
    font-size: 0.85em;
    margin-bottom: 8px;
    font-weight: bold;
  }
  .node-content {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
</style>
