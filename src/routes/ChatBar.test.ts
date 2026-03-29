import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent } from '@testing-library/svelte';
import ChatBar from './ChatBar.svelte';
import { isThinking, activeNodeId } from '$lib/store';

vi.mock('$lib/aiOperations', () => ({
  handleSendMessage: vi.fn()
}));

import * as aiOps from '$lib/aiOperations';

describe('ChatBar Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    activeNodeId.set('some-node');
    isThinking.set(false);
  });

  it('sends the input text and clears the field on enter', async () => {
    const { getByPlaceholderText } = render(ChatBar, { 
      props: { availableAgents: [], showBottomSheet: false } 
    });
    
    const input = getByPlaceholderText('Type a message...') as HTMLInputElement;
    
    await fireEvent.input(input, { target: { value: 'Hello AI' } });
    await fireEvent.keyDown(input, { key: 'Enter' });
    
    expect(aiOps.handleSendMessage).toHaveBeenCalledWith('Hello AI');
    expect(input.value).toBe('');
  });
});
