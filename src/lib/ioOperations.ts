import { get } from 'svelte/store';
import { nodes, edges } from './store.js';
import { NODE_TYPES, ROLES } from './constants.js';
import { demoNodes, demoEdges } from './demoData.js';
import { addNode, focusNode, applyLayout } from './graphOperations.js';
import { handleBranch, handlePromotingExecute } from './aiOperations.js';
import { OpenCodeAPI } from './opencode.js';
import type { AppNode, AppEdge } from './types.js';

const isDemo = typeof window !== 'undefined' 
  ? new URLSearchParams(window.location.search).has('demo') : false;

export function exportToObsidian() {
  const obsidianNodes = get(nodes).map(n => {
    let color = "0"; 
    const isUserRole = 'role' in n.data && n.data.role === ROLES.USER;
    const isAssistant = 'role' in n.data && n.data.role === ROLES.ASSISTANT;
    
    if (isUserRole || n.type === NODE_TYPES.PROMPT) color = "1";
    if (isAssistant) color = "4";
    if (n.type === NODE_TYPES.MODIFIER || n.type === NODE_TYPES.CONTEXT) color = "6";

    // Extract metadata for Obsidian callout
    const nature = n.type || 'unknown';
    const role = 'role' in n.data ? n.data.role : undefined;
    const agent = 'agent' in n.data ? n.data.agent : undefined;
    const modifierType = 'modifierType' in n.data ? n.data.modifierType : undefined;

    let metadataCallout = `> [!info] Metadata\n`;
    metadataCallout += `> **Nature**: ${nature}\n`;
    if (role) metadataCallout += `> **Role**: ${role}\n`;
    if (agent) metadataCallout += `> **Agent**: ${agent}\n`;
    if (modifierType) metadataCallout += `> **Modifier**: ${modifierType}\n`;
    metadataCallout += `\n`;

    const content = n.data.content || '';
    
    return {
      id: n.id, type: 'text', text: metadataCallout + content,
      x: Math.round(n.position.x), y: Math.round(n.position.y),
      width: 350, height: 250, color: color
    };
  });

  const obsidianEdges = get(edges).map(e => ({
    id: e.id, fromNode: e.source, fromSide: 'bottom', toNode: e.target, toSide: 'top'
  }));

  const canvasData = { nodes: obsidianNodes, edges: obsidianEdges };
  const blob = new Blob([JSON.stringify(canvasData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `opencode-canvas-${Date.now()}.canvas`;
  a.click();
  URL.revokeObjectURL(url);
}

export function clearStorage() {
  if (confirm("Are you sure you want to clear the canvas? This cannot be undone.")) {
    nodes.clear();
    edges.clear();
    localStorage.removeItem('opencode-nodes');
    localStorage.removeItem('opencode-edges');
    window.location.reload();
  }
}

export async function initCanvas() {
  if (isDemo) {
    const hydratedDemoNodes = (demoNodes as AppNode[]).map(node => ({
      ...node, data: { ...node.data, onBranch: handleBranch }
    }));
    applyLayout(hydratedDemoNodes, demoEdges as AppEdge[]);
    setTimeout(() => focusNode('ai-1'), 100); 
    return;
  }
  
  try {
    const savedNodes = localStorage.getItem('opencode-nodes');
    const savedEdges = localStorage.getItem('opencode-edges');

    if (savedNodes && savedEdges) {
      const parsedNodes = JSON.parse(savedNodes).map((n: AppNode) => ({
        ...n, data: { ...n.data, onBranch: handleBranch, onExecute: handlePromotingExecute }
      }));
      nodes.set(parsedNodes);
      edges.set(JSON.parse(savedEdges));
      return;
    }
    
    const sessionId = await OpenCodeAPI.createSession([]);
    addNode(
      'node-root', NODE_TYPES.CHAT, 'Hello! Ready to branch?', 
      null, sessionId, { role: ROLES.ASSISTANT, onBranch: handleBranch }
    );
    focusNode('node-root');
  } catch (e) { console.error(e); }
}
