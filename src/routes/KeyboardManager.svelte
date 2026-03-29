<script lang="ts">
  import { edges, activeNodeId } from '$lib/store';
  import { focusNode } from '$lib/canvasManager';

  function handleKeydown(e: KeyboardEvent) {
    const activeTag = document.activeElement?.tagName;
    
    // Ignore keystrokes if the user is typing in an input box, or if no node is selected
    if (!activeTag || ['INPUT','SELECT','TEXTAREA'].includes(activeTag) || !$activeNodeId) return;
    
    if (e.key === 'ArrowUp') {
      // Find the parent node and focus it
      const edge = $edges.find(ed => ed.target === $activeNodeId);
      if (edge) { 
        e.preventDefault(); 
        focusNode(edge.source); 
      }
    } else if (e.key === 'ArrowDown') {
      // Find the child nodes and focus the most recent one
      const children = $edges.filter(ed => ed.source === $activeNodeId);
      if (children.length) { 
        e.preventDefault(); 
        focusNode(children[children.length - 1].target); 
      }
    }
  }
</script>

<svelte:window on:keydown={handleKeydown} />
