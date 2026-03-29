export const NODE_TYPES = {
  CHAT: 'chat',
  FILE: 'file',
  PROMPT: 'prompt',
  CONTEXT: 'context',
  MODIFIER: 'modifier'
} as const;

export const ROLES = {
  USER: 'user',
  ASSISTANT: 'assistant',
  SYSTEM: 'system'
} as const;

export const COLORS = {
  USER: '#4a90e2',
  ASSISTANT: '#50e3c2',
  PROMPT: '#48bb78',
  CONTEXT: '#ed8936',
  MODIFIER: '#f07178',
  DEFAULT: '#222222'
} as const;
