<script lang="ts">
  import { onMount } from 'svelte';
  import { SvelteFlow, Background, Controls, MiniMap } from '@xyflow/svelte';
  import '@xyflow/svelte/dist/style.css';
  
  import ChatNode from './ChatNode.svelte';
  import FileNode from './FileNode.svelte';
  import ModifierNode from './ModifierNode.svelte';
  import ContextNode from './ContextNode.svelte';
  import PromptNode from './PromptNode.svelte';
  
  import TopActions from './TopActions.svelte';
  import ChatBar from './ChatBar.svelte';
  import BottomSheet from './BottomSheet.svelte';
  import KeyboardManager from './KeyboardManager.svelte';
  import DragDropManager from './DragDropManager.svelte';
  
  import { OpenCodeAPI, type Agent } from '$lib/opencode.js';
  import { nodes, edges, selectedAgent, flowInstance } from '$lib/store.js';
  import { initCanvas, handleConnect, focusNode } from '$lib/canvasManager.js';

  const nodeTypes: any = { 
    chat: ChatNode, file: FileNode, modifier: ModifierNode, 
    context: ContextNode, prompt: PromptNode 
  };
  
  const nodesStore: any = nodes;
  const edgesStore: any = edges;

  let showBottomSheet = false;
  let availableAgents: Agent[] = [];

  onMount(async () => {
    availableAgents = await OpenCodeAPI.getAgents();
    if (availableAgents.length > 0) $selectedAgent = availableAgents[0].id;
    await initCanvas();
  });
</script>

<KeyboardManager />
<DragDropManager />

<main>
  
  <TopActions />

  <SvelteFlow 
    nodes={nodesStore} 
    edges={edgesStore} 
    {nodeTypes} 
    on:init={(i) => $flowInstance = i.detail} 
    on:nodeclick={(e) => focusNode(e.detail.node.id)}
    on:connect={handleConnect}
  >
    <Background patternColor="#333" gap={16} />
    <Controls />
    <MiniMap position="bottom-right" />
  </SvelteFlow>

  {#if showBottomSheet}
    <BottomSheet bind:showBottomSheet {availableAgents} />
  {/if}

  <ChatBar bind:showBottomSheet {availableAgents} />

</main>


<style>
  main { 
    height: 100vh; width: 100vw; background: #121212; overflow: hidden; position: relative; 
  }
</style>
