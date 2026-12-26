// Mock LiveStore React hooks and components

export function LiveStoreProvider({ children }: { children: React.ReactNode }) {
  return children;
}

export let useQuery = jest.fn(() => []);

export let useClientDocument = jest.fn(() => ({}));

export let useStore = jest.fn(() => ({ store: {} }));
