// TODO make url configurable
const OPENCODE_URL = 'http://localhost:8001';

export const OpenCodeAPI = {
  async createSession(history) {
    const res = await fetch(`${OPENCODE_URL}/api/sessions`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history }) });
    return (await res.json()).id;
  },
  async getAgents() {
    try {
      const res = await fetch(`${OPENCODE_URL}/api/agents`);
      return (await res.json()).agents.map(a => ({ id: a.id || a.name.toLowerCase(), name: a.name || a.id }));
    } catch (e) { return [{ id: 'default', name: '🧠 Default Agent' }]; }
  },
  async getCommands() {
    try {
      const res = await fetch(`${OPENCODE_URL}/api/commands`);
      return (await res.json()).commands || [];
    } catch (e) { return [{ name: 'compact', description: 'Compact session' }]; }
  },
  async executeCommand(sessionId, cmd) {
    const res = await fetch(`${OPENCODE_URL}/api/sessions/${sessionId}/command`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ command: cmd.replace('/', '') }) });
    return await res.json();
  },
  async streamMessage(sessionId, content, onChunk, options = { agent: 'default', mode: 'chat' }) {
    const res = await fetch(`${OPENCODE_URL}/api/sessions/${sessionId}/chat/stream`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: content, agent: options.agent, mode: options.mode }) });
    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let fullText = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const lines = decoder.decode(value, { stream: true }).split('\n').filter(l => l.trim() !== '');
      for (const line of lines) {
        const jsonStr = line.replace(/^data: /, '');
        if (jsonStr === '[DONE]') continue;
        try {
          const parsed = JSON.parse(jsonStr);
          if (parsed.delta) { fullText += parsed.delta; onChunk(fullText); }
        } catch (e) {}
      }
    }
    return fullText;
  }
};
