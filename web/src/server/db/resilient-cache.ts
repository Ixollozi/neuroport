import { revalidatePath } from "next/cache";

type CacheEntry<T> = {
  value: T;
  expiresAt: number;
};

type CacheState = {
  entries: Map<string, CacheEntry<unknown>>;
  circuitOpenUntil: number;
};

const globalCache = globalThis as unknown as { __npResilientCache?: CacheState };

function getState(): CacheState {
  if (!globalCache.__npResilientCache) {
    globalCache.__npResilientCache = {
      entries: new Map(),
      circuitOpenUntil: 0,
    };
  }
  return globalCache.__npResilientCache;
}

export function invalidatePublicCache(prefix?: string) {
  const state = getState();
  if (!prefix) {
    state.entries.clear();
    return;
  }
  for (const key of state.entries.keys()) {
    if (key.startsWith(prefix)) state.entries.delete(key);
  }
}

export function revalidatePublicContent() {
  invalidatePublicCache();
  try {
    revalidatePath("/ru", "layout");
    revalidatePath("/uz", "layout");
  } catch {
    /* ignore outside Next.js request lifecycle */
  }
}

export async function runWithDbFallback<T>(
  key: string,
  queryFn: () => Promise<T>,
  fallbackFn: () => T,
  opts?: {
    ttlMs?: number;
    timeoutMs?: number;
    cooldownMs?: number;
    fresh?: boolean;
  },
): Promise<T> {
  const state = getState();
  const now = Date.now();
  const ttlMs = opts?.ttlMs ?? 60_000;
  const timeoutMs = opts?.timeoutMs ?? 450;
  const cooldownMs = opts?.cooldownMs ?? 15_000;

  const cached = state.entries.get(key) as CacheEntry<T> | undefined;
  if (!opts?.fresh && cached && now < cached.expiresAt) {
    return cached.value;
  }

  if (now < state.circuitOpenUntil) {
    return cached ? cached.value : fallbackFn();
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const dbPromise = queryFn();
    // Prevent unhandled rejection if DB rejects after timeout wins the race
    dbPromise.catch(() => {});

    const result = await Promise.race<T>([
      dbPromise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error("db-timeout")), timeoutMs);
      }),
    ]);

    state.circuitOpenUntil = 0;
    state.entries.set(key, {
      value: result,
      expiresAt: Date.now() + ttlMs,
    });
    return result;
  } catch {
    state.circuitOpenUntil = Date.now() + cooldownMs;
    return cached ? cached.value : fallbackFn();
  } finally {
    if (timer) clearTimeout(timer);
  }
}
