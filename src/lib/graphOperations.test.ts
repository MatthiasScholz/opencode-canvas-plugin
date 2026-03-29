import { describe, it, expect, vi, beforeEach } from 'vitest';
import { nodes, edges, activeNodeId } from './store.js';
import { addNode } from './graphOperations.js';
import { NODE_TYPES, ROLES } from './constants.js';
import type { AppNode, AppEdge } from './types.js';

vi.mock('./layout.js', () => ({
  getLayoutedElements: (n: AppNode[], e: AppEdge[]) => ({ 
    layoutedNodes: n, layoutedEdges: e 
  })
}));

describe('Graph Operations', () => {
  beforeEach(() => {
    nodes.clear();
    edges.clear();
    activeNodeId.set(null);
  });

  it('adds a new node and edge to the stores', () => {
    const rootNode: AppNode = { 
      id: 'root', type: NODE_TYPES.CHAT, position: { x: 0, y: 0 },
      data: { id: 'root', content: '', sessionId: '123', role: ROLES.USER }
    };
    nodes.set([rootNode]);

    addNode('child-1', NODE_TYPES.CHAT, 'Hello!', rootNode, '123', { role: ROLES.USER });

    let currentNodes: AppNode[] = [];
    nodes.subscribe(n => currentNodes = n)();
    
    let currentEdges: AppEdge[] = [];
    edges.subscribe(e => currentEdges = e)();

    expect(currentNodes).toHaveLength(2);
    expect(currentNodes[1].id).toBe('child-1');
    expect(currentEdges).toHaveLength(1);
    expect(currentEdges[0].source).toBe('root');
  });
});
