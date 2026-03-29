import { describe, it, expect } from 'vitest';
import { buildHistoryPath } from './graphUtils.js';
import { NODE_TYPES, ROLES } from './constants.js';
import type { AppNode, AppEdge } from './types.js';

describe('Graph Utils', () => {
  it('builds a chronological history path and filters non-chat nodes', () => {
    // Set up a mixed graph with chat messages and a file node in the middle
    const nodes: AppNode[] = [
      {
        id: 'root', type: NODE_TYPES.CHAT, position: { x: 0, y: 0 },
        data: { id: 'root', content: 'Hello', sessionId: '1', role: ROLES.ASSISTANT }
      },
      {
        id: 'file-1', type: NODE_TYPES.FILE, position: { x: 0, y: 0 },
        data: { id: 'file-1', content: 'some data', sessionId: '1', filename: 'doc.txt' }
      },
      {
        id: 'user-1', type: NODE_TYPES.CHAT, position: { x: 0, y: 0 },
        data: { id: 'user-1', content: 'Hi AI', sessionId: '1', role: ROLES.USER }
      }
    ];

    // Link them sequentially: root -> file-1 -> user-1
    const edges: AppEdge[] = [
      { id: 'e1', source: 'root', target: 'file-1' },
      { id: 'e2', source: 'file-1', target: 'user-1' }
    ];

    // Trace the path starting from the bottom node
    const history = buildHistoryPath('user-1', nodes, edges);

    // Verify the file node was ignored and the order is root-first
    expect(history).toHaveLength(2);
    expect(history[0]).toEqual({ role: ROLES.ASSISTANT, content: 'Hello' });
    expect(history[1]).toEqual({ role: ROLES.USER, content: 'Hi AI' });
  });

  it('returns an empty array if the start node does not exist', () => {
    const nodes: AppNode[] = [];
    const edges: AppEdge[] = [];
    
    const history = buildHistoryPath('missing-node', nodes, edges);
    
    expect(history).toEqual([]);
  });
});
