import { getDeviceId } from "@/utils/device";
import { makePersistedAdapter } from "@livestore/adapter-expo";

function getStoreId(): string {
  let deviceId = getDeviceId();
  return `keeptend-${deviceId}`;
}

function createAdapter() {
  try {
    let storeId = getStoreId();

    return makePersistedAdapter({
      sync: undefined,
      storage: {
        subDirectory: storeId,
      },
    });
  } catch (error) {
    throw new Error(
      `Failed to create adapter: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

export { createAdapter, getStoreId };
