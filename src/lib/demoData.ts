import { NODE_TYPES, ROLES } from './constants.js';
import type { AppNode, AppEdge } from './types.js';

export const demoNodes: AppNode[] = [
  {
    id: 'root',
    type: NODE_TYPES.CHAT,
    position: { x: 0, y: 0 },
    data: {
      id: 'root',
      content: 'Hello! I am a simulated AI. Ready to explore?',
      sessionId: 'demo-session',
      role: ROLES.ASSISTANT
    }
  },
  {
    id: 'user-1',
    type: NODE_TYPES.CHAT,
    position: { x: 0, y: 150 },
    data: {
      id: 'user-1',
      content: 'Yes, show me how branching works.',
      sessionId: 'demo-session',
      role: ROLES.USER
    }
  },
  {
    id: 'ai-1',
    type: NODE_TYPES.CHAT,
    position: { x: 0, y: 300 },
    data: {
      id: 'ai-1',
      content: 'You can branch the conversation from my responses!',
      sessionId: 'demo-session',
      role: ROLES.ASSISTANT
    }
  }
];

export const demoEdges: AppEdge[] = [
  { id: 'e-root-user-1', source: 'root', target: 'user-1' },
  { id: 'e-user-1-ai-1', source: 'user-1', target: 'ai-1' }
];
