import { NODE_TYPES } from './constants.js';
import type { AppNode, AppEdge, ChatNodeData } from './types.js';

export interface HistoryMessage {
  role: string;
  content: string;
}

export function buildHistoryPath(
  startNodeId: string, 
  nodes: AppNode[], 
  edges: AppEdge[]
): HistoryMessage[] {
  const path: AppNode[] = [];
  let currentId: string | null = startNodeId;

  // Trace the graph backwards from the active node up to the root
  while (currentId) {
    const node = nodes.find((n) => n.id === currentId);
    if (node) {
      path.push(node);
      const parentEdge = edges.find((e) => e.target === currentId);
      currentId = parentEdge ? parentEdge.source : null;
    } else {
      currentId = null;
    }
  }

  // Reverse the path to chronological order and filter out non-chat nodes
  return path
    .reverse()
    .filter((n) => n.type === NODE_TYPES.CHAT)
    .map((n) => {
      // We safely cast the data here because the filter guarantees it is a chat node
      const data = n.data as ChatNodeData;
      return {
        role: data.role,
        content: data.content
      };
    });
}
