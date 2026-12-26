import * as Crypto from "expo-crypto";
import { File, Paths } from "expo-file-system";

let cachedDeviceId: string | null = null;

export async function initializeDeviceId(): Promise<string> {
  if (cachedDeviceId) return cachedDeviceId;

  let deviceIdFile = new File(Paths.document, "device-id.txt");

  try {
    if (deviceIdFile.exists) {
      cachedDeviceId = await deviceIdFile.text();
      return cachedDeviceId;
    }
  } catch {}

  cachedDeviceId = Crypto.randomUUID();
  deviceIdFile.write(cachedDeviceId, {});
  return cachedDeviceId;
}

export function getDeviceId(): string {
  if (!cachedDeviceId) {
    throw new Error("Device ID not initialized. Call initializeDeviceId() first.");
  }
  return cachedDeviceId;
}

export function __resetCachedDeviceIdForTesting(): void {
  cachedDeviceId = null;
}

export function __setCachedDeviceIdForTesting(id: string): void {
  cachedDeviceId = id;
}
