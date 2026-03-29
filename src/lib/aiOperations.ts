import { get } from 'svelte/store';
import { OpenCodeAPI } from './opencode.js';
import { buildHistoryPath } from './graphUtils.js';
import { nodes, edges, activeNodeId, isThinking, selectedAgent, selectedMode } from './store.js';
import { NODE_TYPES, ROLES } from './constants.js';
import { addNode, focusNode } from './graphOperations.js';

const isDemo = typeof window !== 'undefined' 
  ? new URLSearchParams(window.location.search).has('demo') : false;

export async function handleBranch(sourceId: string) {
  isThinking.set(true);
  try {
    const history = buildHistoryPath(sourceId, get(nodes), get(edges));
    const newSessionId = isDemo ? `demo-branch-${Date.now().toString().slice(-4)}`
      : await OpenCodeAPI.createSession(history);
    
    const sourceNode = get(nodes).find(n => n.id === sourceId) || null;
    const branchStartId = `node-branch-${Date.now()}`;
    
    addNode(
      branchStartId, NODE_TYPES.CHAT, 
      `New branch created (Session: ${newSessionId}). What's next?`, 
      sourceNode, newSessionId, { role: ROLES.ASSISTANT, onBranch: handleBranch }
    );
    focusNode(branchStartId);
  } catch (e) { console.error(e); } finally { isThinking.set(false); }
}

export async function handleSendMessage(content: string) {
  const activeId = get(activeNodeId);
  if (!content.trim() || !activeId) return;
  
  const sourceNode = get(nodes).find(n => n.id === activeId) || null;
  if (!sourceNode) return;

  isThinking.set(true); 

  const modifierMatch = content.match(/^\/(constraint|hint|context)\s+(.*)/i);
  if (modifierMatch) {
    const modId = `node-${modifierMatch[1].toLowerCase()}-${Date.now()}`;
    addNode(
      modId, NODE_TYPES.MODIFIER, modifierMatch[2], sourceNode, 
      sourceNode.data.sessionId, { modifierType: modifierMatch[1].toLowerCase() }
    );
    focusNode(modId); 
    isThinking.set(false); 
    return;
  }

  const userNodeId = `node-user-${Date.now()}`;
  addNode(
    userNodeId, NODE_TYPES.CHAT, content, sourceNode, 
    sourceNode.data.sessionId, { role: ROLES.USER }
  );
  
  const aiId = `node-ai-${Date.now()}`;
  const aiParent = get(nodes).find(n => n.id === userNodeId) || null;
  
  addNode(
    aiId, NODE_TYPES.CHAT, '...', aiParent, sourceNode.data.sessionId, 
    { role: ROLES.ASSISTANT, agent: get(selectedAgent), onBranch: handleBranch }
  );
  focusNode(aiId);

  if (isDemo) {
    setTimeout(() => {
      nodes.update(ns => ns.map(n => n.id === aiId 
        ? { ...n, data: { ...n.data, content: `Fake response: **${content}**` } } : n));
      isThinking.set(false);
    }, 1000);
    return;
  }

  try {
    await OpenCodeAPI.streamMessage(sourceNode.data.sessionId, content, (txt: string) => {
      nodes.update(ns => ns.map(n => n.id === aiId 
        ? { ...n, data: { ...n.data, content: txt } } : n));
    }, { agent: get(selectedAgent), mode: get(selectedMode) });
  } catch (e) { console.error(e); } finally { isThinking.set(false); }
}

export async function handlePromotingExecute(nodeId: string) {
  isThinking.set(true);
  try {
    const fullHistory = buildHistoryPath(nodeId, get(nodes), get(edges));
    const contextHistory = fullHistory.slice(0, -1); 
    const sourceNode = get(nodes).find(n => n.id === nodeId) || null;
    if (!sourceNode) throw new Error("Source node not found");

    const promptText = sourceNode.data.content;
    const currentSessionId = isDemo ? `demo-exec-${Date.now().toString().slice(-4)}`
      : await OpenCodeAPI.createSession(contextHistory);
    
    const aiId = `node-ai-${Date.now()}`;
    addNode(
      aiId, NODE_TYPES.CHAT, '...', sourceNode, currentSessionId, 
      { role: ROLES.ASSISTANT, agent: get(selectedAgent), onBranch: handleBranch }
    );
    focusNode(aiId);

    if (isDemo) {
      setTimeout(() => {
        nodes.update(ns => ns.map(n => n.id === aiId 
          ? { ...n, data: { ...n.data, content: `Fake response: **${promptText}**` } } : n));
        isThinking.set(false);
      }, 1000);
      return;
    }

    await OpenCodeAPI.streamMessage(currentSessionId, promptText, (txt: string) => {
      nodes.update(ns => ns.map(n => n.id === aiId 
        ? { ...n, data: { ...n.data, content: txt } } : n));
    }, { agent: get(selectedAgent), mode: get(selectedMode) });

  } catch (e) { console.error(e); } finally { isThinking.set(false); }
}
