import * as Crypto from "expo-crypto";

type UUID = ReturnType<globalThis.Crypto["randomUUID"]>;

if (typeof global.crypto === "undefined") {
  global.crypto = {
    randomUUID(): UUID {
      return Crypto.randomUUID() as UUID;
    },

    getRandomValues<T extends ArrayBufferView>(array: T): T {
      let byteLength = array.byteLength;

      let randomBytes = Crypto.getRandomBytes(byteLength);

      let uint8View = new Uint8Array(array.buffer, array.byteOffset, byteLength);

      uint8View.set(randomBytes);

      return array;
    },
  } as Crypto;
}
