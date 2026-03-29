import type { Node, Edge } from '@xyflow/svelte';
import { NODE_TYPES, ROLES } from './constants.js';

// Extract union types from our constants object
export type NodeType = typeof NODE_TYPES[keyof typeof NODE_TYPES];
export type RoleType = typeof ROLES[keyof typeof ROLES];

// The foundational data every single node shares
export interface BaseNodeData {
  id: string;
  content: string;
  sessionId: string;
  // Make interactive callbacks optional since static nodes might not need them
  onBranch?: (id: string, sessionId: string) => Promise<void>;
  onExecute?: (id: string) => Promise<void>;
  [key: string]: any;
}

// Specialized data structures for specific node types
export interface ChatNodeData extends BaseNodeData {
  role: RoleType;
  agent?: string;
}

export interface FileNodeData extends BaseNodeData {
  filename: string;
}

export interface ModifierNodeData extends BaseNodeData {
  modifierType: string;
}

// A union type of all our specific node variations
export interface CanvasNodeData extends BaseNodeData {
  role?: RoleType;
  agent?: string;
  filename?: string;
  modifierType?: string;
}

// The final types we will use in our Svelte stores
export type AppNode = Node<CanvasNodeData, NodeType>;
export type AppEdge = Edge;
