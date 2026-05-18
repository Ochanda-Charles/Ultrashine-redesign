// Persistent IndexedDB cache for AI preview results.
// Survives page reloads — a user who uploads the same car photo and picks the
// same wheel on a return visit gets the cached result instantly, with no
// Gemini call at all. Zero server cost, zero new infra.
//
// All operations fail open: any IDB error returns undefined / no-op so the
// user flow continues with a fresh API call.

const DB_NAME = "ultrashine-preview-cache";
const STORE = "ai-results";
const VERSION = 1;

let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = indexedDB.open(DB_NAME, VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  // If open fails (private mode, quota, etc.), drop the cached promise so a
  // later call can retry — otherwise we'd be stuck returning the rejection.
  dbPromise.catch(() => {
    dbPromise = null;
  });
  return dbPromise;
}

export async function cacheGet(key: string): Promise<string | undefined> {
  try {
    const db = await openDB();
    return await new Promise<string | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const req = tx.objectStore(STORE).get(key);
      req.onsuccess = () => resolve(req.result as string | undefined);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return undefined;
  }
}

export async function cacheSet(key: string, value: string): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Cache write failures must never break the user flow.
  }
}

/**
 * SHA-256 over the joined inputs. Used to fingerprint the uploaded car photo
 * so cache keys differentiate two different vehicles even if they happen to
 * pick the same wheel + size combination.
 */
export async function hashContent(...parts: string[]): Promise<string> {
  const text = parts.join("|");
  const buf = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
