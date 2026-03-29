import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/svelte';
import TopActions from './TopActions.svelte';

vi.mock('$lib/graphOperations.js', () => ({
  spawnContextNode: vi.fn(),
  spawnPromptNode: vi.fn()
}));

vi.mock('$lib/ioOperations.js', () => ({
  exportToObsidian: vi.fn(),
  clearStorage: vi.fn()
}));

import * as graphOps from '$lib/graphOperations.js';
import * as ioOps from '$lib/ioOperations.js';

describe('TopActions Component', () => {
  it('calls spawnContextNode when Add Context is clicked', async () => {
    const { getByText } = render(TopActions);
    const button = getByText('+ Context');
    
    await fireEvent.click(button);
    expect(graphOps.spawnContextNode).toHaveBeenCalledTimes(1);
  });

  it('calls exportToObsidian when Save is clicked', async () => {
    const { getByText } = render(TopActions);
    const button = getByText('💾 Save');
    
    await fireEvent.click(button);
    expect(ioOps.exportToObsidian).toHaveBeenCalledTimes(1);
  });
});
