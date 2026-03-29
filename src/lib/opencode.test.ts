import { describe, it, expect, vi, beforeEach } from 'vitest';
import { OpenCodeAPI } from './opencode.js';
import type { HistoryMessage } from './graphUtils.js';

describe('OpenCode API Wrapper', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches a list of available agents', async () => {
    const mockAgents = [{ id: 'gpt4', name: 'GPT-4' }];
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockAgents
    });

    const agents = await OpenCodeAPI.getAgents();
    
    expect(agents).toEqual(mockAgents);
    expect(global.fetch).toHaveBeenCalledWith('https://api.opencode.example/agents');
  });

  it('creates a new session and returns the session ID', async () => {
    const mockHistory: HistoryMessage[] = [
      { role: 'user', content: 'Hello' }
    ];
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ sessionId: 'session-xyz' })
    });

    const sessionId = await OpenCodeAPI.createSession(mockHistory);
    
    expect(sessionId).toBe('session-xyz');
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  it('streams text chunks and calls the update callback', async () => {
    // Simulate a stream that yields two chunks of text
    const mockStream = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode('Hello '));
        controller.enqueue(new TextEncoder().encode('World!'));
        controller.close();
      }
    });

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      body: mockStream
    });

    const updateCallback = vi.fn();
    
    await OpenCodeAPI.streamMessage('session-xyz', 'Hi', updateCallback);

    // The callback should be hit twice, accumulating the text each time
    expect(updateCallback).toHaveBeenCalledTimes(2);
    expect(updateCallback).toHaveBeenNthCalledWith(1, 'Hello ');
    expect(updateCallback).toHaveBeenNthCalledWith(2, 'Hello World!');
  });
});
