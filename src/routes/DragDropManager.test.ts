import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent } from '@testing-library/svelte';
import DragDropManager from './DragDropManager.svelte';
import { nodes, activeNodeId } from '$lib/store';
import { NODE_TYPES } from '$lib/constants';

vi.mock('$lib/graphOperations', () => ({
  addNode: vi.fn(),
  focusNode: vi.fn()
}));

import * as graphOps from '$lib/graphOperations';

describe('DragDropManager Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    nodes.set([{ 
      id: 'test-node', type: NODE_TYPES.CHAT, position: { x: 0, y: 0 },
      data: { id: 'test', content: '', sessionId: 'session-123' }
    }]);
    activeNodeId.set('test-node');

    global.FileReader = class {
      readAsText(file: Blob) {
        // @ts-ignore - Mocking the onload event
        this.onload({ target: { result: 'Mocked file content' } });
      }
    } as any;
  });

  it('reads the file and attaches it to the active node', async () => {
    render(DragDropManager);

    const file = new File(['Mocked file content'], 'data.txt', { 
      type: 'text/plain' 
    });
    
    await fireEvent.drop(window, { dataTransfer: { files: [file] } });
    
    expect(graphOps.addNode).toHaveBeenCalledTimes(1);
    expect(graphOps.addNode).toHaveBeenCalledWith(
      expect.stringMatching(/^node-file-\d+$/),
      NODE_TYPES.FILE,
      'Mocked file content',
      expect.objectContaining({ id: 'test-node' }),
      'session-123',
      { filename: 'data.txt' }
    );
  });
});
