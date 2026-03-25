// Main Canvas
<script>
  import { Handle, Position } from '@xyflow/svelte';
  import { marked } from 'marked';
  import { markedHighlight } from 'marked-highlight';
  import hljs from 'highlight.js';
  import 'highlight.js/styles/atom-one-dark.css'; 

  marked.use(markedHighlight({ langPrefix: 'hljs language-', highlight(code, lang) { return (lang && hljs.getLanguage(lang)) ? hljs.highlight(code, { language: lang }).value : hljs.highlightAuto(code).value; } }));

  export let data; 
  $: parsedContent = marked.parse(data.content || '');
</script>

<div class="chat-card {data.role}">
  <Handle type="target" position={Position.Top} />
  <div class="header">
    <strong>{data.role === 'user' ? 'You' : (data.agent || 'OpenCode')}</strong>
    <span class="session-badge">{data.sessionId?.slice(-6)}</span>
  </div>
  <div class="content markdown-body">{@html parsedContent}</div>
  <button on:click={() => data.onBranch(data.id, data.sessionId)}>🌿 Branch</button>
  <Handle type="source" position={Position.Bottom} />
</div>

<style>
  .chat-card { width: 90vw; max-width: 350px; background: #1e1e1e; border: 1px solid #333; border-radius: 8px; padding: 12px; }
  .user { border-color: #4a90e2; }
  .assistant { border-color: #50e3c2; }
  .system { border-color: #888; opacity: 0.8; }
  :global(.svelte-flow__node.selected .chat-card) { box-shadow: 0 0 0 3px #4a90e2; border-color: #4a90e2 !important; }
  button { min-height: 44px; width: 100%; margin-top: 10px; background: #333; color: #fff; border: none; border-radius: 4px; cursor: pointer; }
</style>
