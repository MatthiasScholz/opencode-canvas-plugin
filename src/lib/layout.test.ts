import { describe, it, expect } from 'vitest';
import { getLayoutedElements } from './layout.js';
import { NODE_TYPES, ROLES } from './constants.js';
import type { AppNode, AppEdge } from './types.js';

describe('Layout Engine', () => {
  it('calculates new positions for nodes based on edges', () => {
    const nodes: AppNode[] = [
      { 
        id: 'parent', type: NODE_TYPES.CHAT, position: { x: 0, y: 0 }, 
        data: { id: 'parent', content: 'Top', sessionId: '1', role: ROLES.USER } 
      },
      { 
        id: 'child', type: NODE_TYPES.CHAT, position: { x: 0, y: 0 }, 
        data: { id: 'child', content: 'Bottom', sessionId: '1', role: ROLES.ASSISTANT } 
      }
    ];
    
    const edges: AppEdge[] = [
      { id: 'e-parent-child', source: 'parent', target: 'child' }
    ];

    const { layoutedNodes } = getLayoutedElements(nodes, edges, 'TB');

    // The parent node should be mathematically positioned above the child node
    expect(layoutedNodes[0].position.y).toBeLessThan(layoutedNodes[1].position.y);
  });
});
