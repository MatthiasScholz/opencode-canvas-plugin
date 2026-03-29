import { writable } from 'svelte/store';
import type { Writable } from 'svelte/store';
import type { AppNode, AppEdge } from './types.js';

// A generic utility to automatically sync any store with localStorage
function createPersistentStore<T>(key: string, initialValue: T): Writable<T> {
  const isBrowser = typeof window !== 'undefined';
  const isDemo = isBrowser ? new URLSearchParams(window.location.search).has('demo') : false;

  let storedValue = initialValue;
  if (isBrowser && !isDemo) {
    const item = localStorage.getItem(key);
    if (item) storedValue = JSON.parse(item);
  }

  const store = writable<T>(storedValue);

  store.subscribe((value) => {
    if (isBrowser && !isDemo) {
      localStorage.setItem(key, JSON.stringify(value));
    }
  });

  return store;
}

// The custom Node store encapsulating specific graph behaviors
function createNodeStore() {
  const { subscribe, set, update } = createPersistentStore<AppNode[]>('opencode-nodes', []);

  return {
    subscribe,
    set,
    update,
    addNode: (node: AppNode) => update((nodes) => [...nodes, node]),
    clear: () => set([]),
    focus: (id: string) => update((nodes) => 
      nodes.map((n) => ({ ...n, selected: n.id === id }))
    )
  };
}

// The custom Edge store
function createEdgeStore() {
  const { subscribe, set, update } = createPersistentStore<AppEdge[]>('opencode-edges', []);

  return {
    subscribe,
    set,
    update,
    clear: () => set([])
  };
}

// Export the specialized stores and the standard primitive stores
export const nodes = createNodeStore();
export const edges = createEdgeStore();
export const activeNodeId = writable<string | null>(null);
export const isThinking = writable<boolean>(false);
export const selectedAgent = writable<string>('default');
export const selectedMode = writable<string>('chat');
export const flowInstance = writable<any>(null);
