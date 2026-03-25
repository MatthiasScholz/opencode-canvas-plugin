// Includes Desktop + Mobile Bottom Sheet
<script>
  import { onMount } from 'svelte';
  import { writable, get } from 'svelte/store';
  import { SvelteFlow, Background, Controls, MiniMap } from '@xyflow/svelte';
  import '@xyflow/svelte/dist/style.css';
  
  import ChatNode from './ChatNode.svelte';
  import FileNode from './FileNode.svelte';
  import ModifierNode from './ModifierNode.svelte';
  import { OpenCodeAPI } from '$lib/opencode.js';
  import { getLayoutedElements } from '$lib/layout.js';
  import { buildHistoryPath } from '$lib/graphUtils.js';

  const nodeTypes = { chat: ChatNode, file: FileNode, modifier: ModifierNode };
  const nodes = writable([]);
  const edges = writable([]);
  
  let flowInstance = null;
  let activeNodeId = null; 
  let userInput = '';
  let isThinking = false;
  
  // Mobile / UI State
  let showBottomSheet = false;
  let fileInput;
  let availableAgents = [];
  let availableCommands = [];
  let selectedAgent = 'default';
  let selectedMode = 'chat';
  
  $: filteredCommands = userInput.startsWith('/') ? availableCommands.filter(c => c.name.toLowerCase().includes(userInput.slice(1).toLowerCase())) : [];
  $: showCommandMenu = filteredCommands.length > 0;

  onMount(async () => {
    if (new URLSearchParams(window.location.search).has('demo')) return;
    try {
      availableAgents = await OpenCodeAPI.getAgents();
      availableCommands = await OpenCodeAPI.getCommands();
      if (availableAgents.length > 0) selectedAgent = availableAgents[0].id;
      const sessionId = await OpenCodeAPI.createSession([]);
      addNode('node-root', 'chat', 'Hello! Ready to branch?', null, sessionId, { role: 'assistant' });
      focusNode('node-root');
    } catch (e) { console.error(e); }
  });

  function applyLayout(currNodes, currEdges) {
    const { layoutedNodes, layoutedEdges } = getLayoutedElements(currNodes, currEdges, 'TB');
    nodes.set(layoutedNodes); edges.set(layoutedEdges);
  }

  function addNode(id, type, content, parentNode, sessionId, extraData = {}) {
    let currNodes = get(nodes); let currEdges = get(edges);
    currNodes.push({ id, type, position: { x: 0, y: 0 }, data: { id, content, sessionId, onBranch: handleBranch, ...extraData } });
    if (parentNode) currEdges.push({ id: `e-${parentNode.id}-${id}`, source: parentNode.id, target: id });
    applyLayout(currNodes, currEdges);
  }

  function focusNode(nodeId) {
    if (!nodeId) return;
    activeNodeId = nodeId;
    nodes.update(ns => ns.map(n => ({ ...n, selected: n.id === nodeId })));
    if (flowInstance) {
      const target = get(nodes).find(n => n.id === nodeId);
      if (target) flowInstance.setCenter(target.position.x + 160, target.position.y + 125, { zoom: 1.2, duration: 600 });
    }
  }

  async function handleBranch(sourceId, currentSessionId) {
    isThinking = true;
    try {
      const history = buildHistoryPath(sourceId, get(nodes), get(edges));
      const newSessionId = await OpenCodeAPI.createSession(history);
      focusNode(sourceId);
      alert(`Branched! Session: ${newSessionId}`);
    } catch (e) { console.error(e); } finally { isThinking = false; }
  }

  async function handleSendMessage() {
    if (!userInput.trim() || !activeNodeId) return;
    const sourceNode = get(nodes).find(n => n.id === activeNodeId);
    const content = userInput; userInput = ''; isThinking = true; showCommandMenu = false;

    // Modifiers / Commands Interceptor
    const modifierMatch = content.match(/^\/(constraint|hint|context)\s+(.*)/i);
    if (modifierMatch) {
      const modId = `node-${modifierMatch[1].toLowerCase()}-${Date.now()}`;
      addNode(modId, 'modifier', modifierMatch[2], sourceNode, sourceNode.data.sessionId, { modifierType: modifierMatch[1].toLowerCase() });
      focusNode(modId); isThinking = false; return;
    }

    const userNodeId = `node-user-${Date.now()}`;
    addNode(userNodeId, 'chat', content, sourceNode, sourceNode.data.sessionId, { role: 'user' });
    
    const assistantNodeId = `node-ai-${Date.now()}`;
    addNode(assistantNodeId, 'chat', '...', get(nodes).find(n => n.id === userNodeId), sourceNode.data.sessionId, { role: 'assistant', agent: selectedAgent, mode: selectedMode });
    focusNode(assistantNodeId);

    try {
      await OpenCodeAPI.streamMessage(sourceNode.data.sessionId, content, (txt) => {
        nodes.update(ns => ns.map(n => n.id === assistantNodeId ? { ...n, data: { ...n.data, content: txt } } : n));
      }, { agent: selectedAgent, mode: selectedMode });
    } catch (e) { console.error(e); } finally { isThinking = false; }
  }

  function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file || !activeNodeId) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
      const sourceNode = get(nodes).find(n => n.id === activeNodeId);
      const fileId = `node-file-${Date.now()}`;
      addNode(fileId, 'file', e.target.result, sourceNode, sourceNode.data.sessionId, { filename: file.name });
      focusNode(fileId); showBottomSheet = false; event.target.value = null;
    };
    reader.readAsText(file); 
  }

  function onDrop(event) {
    event.preventDefault();
    handleFileUpload({ target: { files: event.dataTransfer.files } });
  }

  function handleKeydown(e) {
    if (['INPUT','SELECT'].includes(document.activeElement?.tagName) || !activeNodeId) return;
    if (e.key === 'ArrowUp') {
      const edge = get(edges).find(ed => ed.target === activeNodeId);
      if (edge) { e.preventDefault(); focusNode(edge.source); }
    } else if (e.key === 'ArrowDown') {
      const children = get(edges).filter(ed => ed.source === activeNodeId);
      if (children.length) { e.preventDefault(); focusNode(children[children.length - 1].target); }
    }
  }
</script>

<svelte:window on:keydown={handleKeydown} />

<main on:dragover={(e) => e.preventDefault()} on:drop={onDrop}>
  <SvelteFlow {nodes} {edges} {nodeTypes} on:init={(i) => flowInstance = i} on:nodeclick={(e) => focusNode(e.detail.node.id)}>
    <Background color="#222" gap={16} />
    <Controls />
    <MiniMap position="bottom-right" />
  </SvelteFlow>

  {#if showBottomSheet}
    <div class="sheet-backdrop" on:click={() => showBottomSheet = false}>
      <div class="bottom-sheet" on:click|stopPropagation>
        <div class="sheet-header"><h3>Options</h3><button on:click={() => showBottomSheet = false}>✕</button></div>
        <div class="sheet-content">
          <select bind:value={selectedAgent} class="sheet-select">{#each availableAgents as a}<option value={a.id}>{a.name}</option>{/each}</select>
          <select bind:value={selectedMode} class="sheet-select"><option value="chat">Chat</option><option value="plan">Plan</option></select>
          <button class="sheet-action-btn" on:click={() => fileInput.click()}>📎 Attach File</button>
          <input type="file" bind:this={fileInput} on:change={handleFileUpload} hidden />
        </div>
      </div>
    </div>
  {/if}

  <div class="chat-bar">
    <div class="desktop-only">
      <select bind:value={selectedAgent}><option value="default">Default</option></select>
    </div>
    <button class="mobile-only action-toggle-btn" on:click={() => showBottomSheet = true}>➕</button>
    <input type="text" bind:value={userInput} on:keydown={e => e.key === 'Enter' && handleSendMessage()} placeholder="Type a message or / for commands..." />
    <button on:click={handleSendMessage}>Send</button>
  </div>
</main>

<style>
  main { height: 100vh; width: 100vw; }
  .chat-bar { position: absolute; bottom: 20px; left: 50%; transform: translateX(-50%); display: flex; gap: 10px; background: #1e1e1e; padding: 12px; border-radius: 8px; z-index: 10; width: 90%; max-width: 700px; }
  .chat-bar input { flex-grow: 1; padding: 8px; background: #2a2a2a; color: white; border: 1px solid #444; border-radius: 4px; }
  .desktop-only { display: flex; gap: 8px; }
  .mobile-only { display: none; }
  @media (max-width: 768px) { .desktop-only { display: none; } .mobile-only { display: block; } .chat-bar input { font-size: 16px; } }
  .sheet-backdrop { position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.6); z-index: 1000; display: flex; align-items: flex-end; }
  .bottom-sheet { width: 100%; background: #1e1e1e; padding: 20px; border-radius: 20px 20px 0 0; }
  .sheet-content { display: flex; flex-direction: column; gap: 10px; }
</style>
