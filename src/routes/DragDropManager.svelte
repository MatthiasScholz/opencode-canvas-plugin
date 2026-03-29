<script lang="ts">
  import { nodes, activeNodeId } from '$lib/store';
  import { addNode, focusNode } from '$lib/canvasManager';
  import type { AppNode } from '$lib/types';

  function handleDragOver(e: DragEvent) {
    // Prevent default to allow the drop action to trigger
    e.preventDefault();
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer?.files[0];
    
    // We only process the file if a node is actively selected to attach it to
    if (!file || !$activeNodeId) return;
    
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const result = ev.target?.result;
      if (typeof result !== 'string') return;

      const sourceNode = $nodes.find(n => n.id === $activeNodeId);
      if (!sourceNode) return;

      const fileId = `node-file-${Date.now()}`;
      
      addNode(
        fileId, 'file', result, sourceNode, 
        sourceNode.data.sessionId, { filename: file.name }
      );
      
      focusNode(fileId);
    };
    reader.readAsText(file);
  }
</script>

<svelte:window on:dragover={handleDragOver} on:drop={handleDrop} />
