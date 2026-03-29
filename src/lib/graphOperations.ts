import { get } from 'svelte/store';
import { addEdge, type Connection } from '@xyflow/svelte';
import { getLayoutedElements } from './layout.js';
import { nodes, edges, activeNodeId, flowInstance } from './store.js';
import { NODE_TYPES } from './constants.js';
import type { AppNode, AppEdge, CanvasNodeData, NodeType } from './types.js';

export function applyLayout(currNodes: AppNode[], currEdges: AppEdge[]) {
  const { layoutedNodes, layoutedEdges } = getLayoutedElements(currNodes, currEdges, 'TB');
  nodes.set(layoutedNodes); 
  edges.set(layoutedEdges);
}

export function focusNode(nodeId: string) {
  if (!nodeId) return;
  activeNodeId.set(nodeId);
  nodes.focus(nodeId);
  
  const instance = get(flowInstance);
  if (instance) {
    const target = get(nodes).find((n) => n.id === nodeId);
    if (target) {
      instance.setCenter(target.position.x + 160, target.position.y + 125, { 
        zoom: 1.2, duration: 600 
      });
    }
  }
}

export function addNode(
  id: string, type: NodeType, content: string, parentNode: AppNode | null, 
  sessionId: string, extraData: Partial<CanvasNodeData> = {}
) {
  const currNodes = get(nodes); 
  const currEdges = get(edges);
  
  const newNode: AppNode = { 
    id, type, position: { x: 0, y: 0 }, 
    data: { id, content, sessionId, ...extraData } as CanvasNodeData
  };
  
  const nextNodes = [...currNodes, newNode];
  const nextEdges = parentNode 
    ? [...currEdges, { id: `e-${parentNode.id}-${id}`, source: parentNode.id, target: id }]
    : [...currEdges];
  
  applyLayout(nextNodes, nextEdges);
}

export function spawnContextNode() {
  const id = `node-context-${Date.now()}`;
  addNode(id, NODE_TYPES.CONTEXT, '', null, '');
  setTimeout(() => focusNode(id), 50);
}

export function spawnPromptNode(onExecuteCallback: (id: string) => Promise<void>) {
  const id = `node-prompt-${Date.now()}`;
  addNode(id, NODE_TYPES.PROMPT, '', null, '', { onExecute: onExecuteCallback });
  setTimeout(() => focusNode(id), 50);
}

export function handleConnect(event: { detail: { connection: Connection } }) {
  edges.update(eds => addEdge(event.detail.connection, eds));
}
