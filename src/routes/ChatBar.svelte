<script lang="ts">
  import { selectedAgent, isThinking, activeNodeId } from '$lib/store';
  import { handleSendMessage } from '$lib/canvasManager';
  import type { Agent } from '$lib/opencode';
  
  export let availableAgents: Agent[] = [];
  export let showBottomSheet: boolean;
  let userInput = '';

  function submitMessage() {
    handleSendMessage(userInput);
    userInput = '';
  }
</script>

<div class="chat-bar">
  <div class="desktop-only">
    <select bind:value={$selectedAgent}>
      <option value="default">Default</option>
      {#each availableAgents as a}
        <option value={a.id}>{a.name}</option>
      {/each}
    </select>
  </div>
  <button class="mobile-only action-toggle-btn" on:click={() => showBottomSheet = true}>
    ➕
  </button>
  <input 
    type="text" bind:value={userInput} 
    on:keydown={e => e.key === 'Enter' && submitMessage()} 
    placeholder="Type a message..." 
  />
  <button on:click={submitMessage} disabled={!$activeNodeId}>
    {$isThinking ? '...' : 'Send'}
  </button>
</div>

<style>
  .chat-bar { 
    position: absolute; bottom: 20px; left: 50%; transform: translateX(-50%); 
    display: flex; gap: 10px; background: #1e1e1e; padding: 12px; border-radius: 8px; 
    z-index: 10; width: 90%; max-width: 700px; box-shadow: 0 4px 20px rgba(0,0,0,0.4);
  }
  .chat-bar input { 
    flex-grow: 1; padding: 8px 12px; background: #2a2a2a; color: white; 
    border: 1px solid #444; border-radius: 4px; outline: none;
  }
  .chat-bar input:focus { border-color: #4a90e2; }
  .chat-bar button {
    padding: 8px 16px; background: #4a90e2; color: white; border: none; 
    border-radius: 4px; cursor: pointer;
  }
  .chat-bar button:disabled { background: #333; cursor: not-allowed; }
  
  .desktop-only { display: flex; gap: 8px; }
  .desktop-only select {
    background: #2a2a2a; color: white; border: 1px solid #444; border-radius: 4px; 
  }
  .mobile-only { display: none; }
  
  @media (max-width: 768px) { 
    .desktop-only { display: none; } 
    .mobile-only { display: block; } 
    .chat-bar input { font-size: 16px; } 
  }
  .action-toggle-btn {
    background: #333; color: white; border: none; border-radius: 8px; 
    width: 42px; height: 42px; font-size: 18px; cursor: pointer;
  }
</style>
