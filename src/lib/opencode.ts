import type { HistoryMessage } from './graphUtils.js';

export interface Agent {
  id: string;
  name: string;
}

export interface StreamOptions {
  agent?: string;
  mode?: string;
}

export const OpenCodeAPI = {
  async getAgents(): Promise<Agent[]> {
    try {
      // Replace with your actual API endpoint
      const response = await fetch('https://api.opencode.example/agents');
      if (!response.ok) throw new Error('Failed to fetch agents');
      const data = await response.json();
      return data as Agent[];
    } catch (error) {
      console.error('Error fetching agents:', error);
      return [{ id: 'default', name: 'Default Assistant' }];
    }
  },

  async createSession(history: HistoryMessage[]): Promise<string> {
    try {
      const response = await fetch('https://api.opencode.example/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ history })
      });
      if (!response.ok) throw new Error('Failed to create session');
      const data = await response.json();
      return data.sessionId as string;
    } catch (error) {
      console.error('Error creating session:', error);
      return `fallback-session-${Date.now()}`;
    }
  },

  async streamMessage(
    sessionId: string, 
    content: string, 
    onUpdate: (text: string) => void,
    options: StreamOptions = {}
  ): Promise<void> {
    try {
      const response = await fetch(`https://api.opencode.example/chat/${sessionId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, ...options })
      });

      if (!response.body) throw new Error('No readable stream available');

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let accumulatedText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        accumulatedText += chunk;
        onUpdate(accumulatedText);
      }
    } catch (error) {
      console.error('Streaming error:', error);
      onUpdate('Error connecting to the AI. Please try again.');
    }
  }
};
