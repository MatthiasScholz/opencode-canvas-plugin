<script lang="ts">
  import { selectedAgent, activeNodeId, nodes } from '$lib/store';
  import { addNode, focusNode } from '$lib/canvasManager';
  import type { Agent } from '$lib/opencode';

  export let availableAgents: Agent[] = [];
  export let showBottomSheet: boolean;
  let fileInput: HTMLInputElement;

  function handleFileUpload(event: Event) {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (!file || !$activeNodeId) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
      const result = e.target?.result;
      if (typeof result !== 'string') return;

      const sourceNode = $nodes.find(n => n.id === $activeNodeId);
      if (!sourceNode) return;

      const fileId = `node-file-${Date.now()}`;
      addNode(
        fileId, 'file', result, sourceNode, 
        sourceNode.data.sessionId, { filename: file.name }
      );
      focusNode(fileId); 
      showBottomSheet = false; 
      target.value = '';
    };
    reader.readAsText(file); 
  }
</script>

<!-- svelte-ignore a11y-click-events-have-key-events -->
<div class="sheet-backdrop" on:click={() => showBottomSheet = false} role="presentation">
  <div class="bottom-sheet" on:click|stopPropagation role="presentation">
    <div class="sheet-header">
      <h3>Options</h3>
      <button on:click={() => showBottomSheet = false}>✕</button>
    </div>
    <div class="sheet-content">
      <select bind:value={$selectedAgent} class="sheet-select">
        {#each availableAgents as a}
          <option value={a.id}>{a.name}</option>
        {/each}
      </select>
      <button class="sheet-action-btn" on:click={() => fileInput.click()}>
        📎 Attach File
      </button>
      <input type="file" bind:this={fileInput} on:change={handleFileUpload} hidden />
    </div>
  </div>
</div>

<style>
  .sheet-backdrop { 
    position: absolute; top: 0; left: 0; right: 0; bottom: 0; 
    background: rgba(0,0,0,0.6); z-index: 1000; display: flex; align-items: flex-end; 
  }
  .bottom-sheet { 
    width: 100%; background: #1e1e1e; padding: 20px; border-radius: 20px 20px 0 0; 
  }
  .sheet-content { display: flex; flex-direction: column; gap: 10px; }
  .sheet-header { 
    display: flex; justify-content: space-between; color: white; margin-bottom: 15px; 
  }
  .sheet-select { 
    padding: 12px; background: #333; color: white; border: none; border-radius: 8px; 
  }
  .sheet-action-btn { 
    padding: 14px; background: #4a90e2; color: white; border: none; border-radius: 8px; 
    cursor: pointer; font-weight: bold;
  }
</style>
