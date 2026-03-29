<script lang="ts">
  import { 
    spawnContextNode, spawnPromptNode, exportToObsidian, clearStorage, handlePromotingExecute 
  } from '$lib/canvasManager.js';
</script>

<div class="top-actions">
  <button class="export-btn context-btn" on:click={() => spawnContextNode()}>+ Context</button>
  <button class="export-btn prompt-btn" on:click={() => spawnPromptNode(handlePromotingExecute)}>+ Prompt</button>
  <button class="export-btn" on:click={() => exportToObsidian()}>💾 Save</button>

  <button class="export-btn clear-btn" on:click={() => clearStorage()}>🗑️ Clear</button>
</div>

<style>
  .top-actions {
    position: absolute; top: 20px; right: 20px; z-index: 10; display: flex; gap: 10px;
  }
  .export-btn {
    background: #7c3aed; color: white; border: none; padding: 10px 16px; 
    border-radius: 6px; font-weight: bold; cursor: pointer; 
    box-shadow: 0 4px 12px rgba(0,0,0,0.3); transition: transform 0.2s;
  }
  .export-btn:hover { transform: translateY(-2px); filter: brightness(1.1); }
  .context-btn { background: #ed8936; }
  .prompt-btn { background: #48bb78; }
  .clear-btn { background: #e53e3e; }
</style>
