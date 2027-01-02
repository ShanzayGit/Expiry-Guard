import { secureStorage } from "../lib/secureStorage";

// The offline copy of a user's data. Encrypted, and separate for every user.
// kind: "items" | "profile"

const KINDS = ["items", "profile"];

// Only letters, digits and "-" (a user id is a UUID), which SecureStore accepts
function cacheKey(kind, userId) {
  return `expiry-guard-${kind}-${userId}`;
}

export async function saveCache(kind, userId, data) {
  try {
    const text = JSON.stringify({ savedAt: new Date().toISOString(), data });
    await secureStorage.setItem(cacheKey(kind, userId), text);
  } catch (error) {
    if (__DEV__) console.log("CACHE SAVE ERROR:", error?.message);
  }
}

// Returns { savedAt, data } or null
export async function loadCache(kind, userId) {
  try {
    const text = await secureStorage.getItem(cacheKey(kind, userId));
    return text ? JSON.parse(text) : null;
  } catch {
    return null; // unreadable copy: behave as if there is none
  }
}

// Used on logout: the next person on this phone must not see this data
export async function clearCache(userId) {
  for (const kind of KINDS) {
    try {
      await secureStorage.removeItem(cacheKey(kind, userId));
    } catch {
      // nothing more to do
    }
  }
}
