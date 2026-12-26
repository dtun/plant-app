export let makePersistedAdapter = jest.fn(() => ({
  connect: jest.fn(),
  disconnect: jest.fn(),
}));
