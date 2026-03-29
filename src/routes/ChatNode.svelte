<script lang="ts">
  import BaseNode from './BaseNode.svelte';
  import { COLORS, ROLES } from '$lib/constants.js';
  import type { ChatNodeData } from '$lib/types.js';

  export let id: string;
  export let data: ChatNodeData;
  export let selected: boolean;
  export let dragging: boolean;
  export let draggable: boolean;
  export let selectable: boolean;
  export let deletable: boolean;
  export let type: string;
  export let zIndex: number;
  export let isConnectable: boolean;
  export let positionAbsoluteX: number;
  export let positionAbsoluteY: number;
  
  $: isUser = data.role === ROLES.USER;
  $: color = isUser ? COLORS.USER : COLORS.ASSISTANT;
  $: icon = isUser ? '👤' : '🤖';
  $: title = isUser ? 'User' : (data.agent || 'AI Assistant');
</script>

<BaseNode {color} {title} {icon}>
  <div class="chat-content {isUser ? 'user-text' : 'ai-text'}">
    {data.content}
  </div>
  
  {#if !isUser && data.onBranch}
    <button class="branch-btn" on:click={() => data.onBranch?.(data.id, data.sessionId)}>
      🌿 Branch
    </button>
  {/if}
</BaseNode>

<style>
  .chat-content { 
    padding: 4px; font-size: 0.9em; line-height: 1.4; color: #e2e8f0; 
  }
  .user-text { font-style: italic; color: #90cdf4; }
  .branch-btn {
    margin-top: 8px; width: 100%; background: #2b6cb0; color: white;
    border: none; padding: 6px; border-radius: 4px; cursor: pointer;
  }
  .branch-btn:hover { background: #3182ce; }
</style>
