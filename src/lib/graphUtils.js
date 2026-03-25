export function buildHistoryPath(targetNodeId, nodes, edges) {
  const history = [];
  let currentNodeId = targetNodeId;
  while (currentNodeId) {
    const node = nodes.find(n => n.id === currentNodeId);
    if (node) {
      if (node.type === 'file') history.unshift({ role: 'system', content: `[Attached File: ${node.data.filename}]\n\`\`\`\n${node.data.content}\n\`\`\`` });
      else if (node.type === 'modifier') history.unshift({ role: 'system', content: `[${node.data.modifierType.toUpperCase()}]: ${node.data.content}` });
      else history.unshift({ role: node.data.role, content: node.data.content });
    }
    const parentEdge = edges.find(e => e.target === currentNodeId);
    currentNodeId = parentEdge ? parentEdge.source : null;
  }
  return history;
}
