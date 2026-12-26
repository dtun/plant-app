let mockUuidCounter = 0;

export function randomUUID(): string {
  mockUuidCounter++;
  return `mock-uuid-${mockUuidCounter}`;
}

export function __resetMockCrypto(): void {
  mockUuidCounter = 0;
}
