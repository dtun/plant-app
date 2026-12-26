let mockDatabase = {
  execSync: jest.fn(),
  closeSync: jest.fn(),
  withTransactionSync: jest.fn((callback: () => void) => callback()),
  getFirstSync: jest.fn(() => ({ user_version: 1 })),
  getAllSync: jest.fn(() => []),
  runSync: jest.fn(),
};

export let openDatabaseSync = jest.fn(() => mockDatabase);

export class NativeDatabase {
  constructor() {
    return mockDatabase as any;
  }
}

export default {
  openDatabaseSync,
  NativeDatabase,
};
