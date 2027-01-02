import AsyncStorage from "@react-native-async-storage/async-storage";
import * as aesjs from "aes-js";
import * as SecureStore from "expo-secure-store";
import "react-native-get-random-values"; // needed for crypto.getRandomValues

// Stores text ENCRYPTED on the phone.
//  - the AES key lives in SecureStore (Android Keystore)
//  - the encrypted text lives in AsyncStorage
// So a copy of the app's storage is useless without the Keystore key.
// Used for the login session and for the offline copy of the user's data.
class LargeSecureStore {
  async _encrypt(key, value) {
    const encryptionKey = crypto.getRandomValues(new Uint8Array(256 / 8));
    const cipher = new aesjs.ModeOfOperation.ctr(
      encryptionKey,
      new aesjs.Counter(1),
    );
    const encryptedBytes = cipher.encrypt(aesjs.utils.utf8.toBytes(value));

    await SecureStore.setItemAsync(
      key,
      aesjs.utils.hex.fromBytes(encryptionKey),
    );

    return aesjs.utils.hex.fromBytes(encryptedBytes);
  }

  async _decrypt(key, value) {
    const encryptionKeyHex = await SecureStore.getItemAsync(key);
    if (!encryptionKeyHex) return encryptionKeyHex;

    const cipher = new aesjs.ModeOfOperation.ctr(
      aesjs.utils.hex.toBytes(encryptionKeyHex),
      new aesjs.Counter(1),
    );
    const decryptedBytes = cipher.decrypt(aesjs.utils.hex.toBytes(value));

    return aesjs.utils.utf8.fromBytes(decryptedBytes);
  }

  async getItem(key) {
    // Avoid touching native storage during server-side bundling (no "window" there)
    if (typeof window === "undefined") return null;

    const encrypted = await AsyncStorage.getItem(key);
    if (!encrypted) return encrypted;

    return await this._decrypt(key, encrypted);
  }

  async setItem(key, value) {
    if (typeof window === "undefined") return;

    const encrypted = await this._encrypt(key, value);
    await AsyncStorage.setItem(key, encrypted);
  }

  async removeItem(key) {
    if (typeof window === "undefined") return;

    await AsyncStorage.removeItem(key);
    await SecureStore.deleteItemAsync(key);
  }
}

export const secureStorage = new LargeSecureStore();
