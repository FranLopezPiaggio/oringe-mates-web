interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const globalForRateLimit = globalThis as unknown as {
  __origenMatesRateLimit?: Map<string, number[]>;
};

const store = (globalForRateLimit.__origenMatesRateLimit ??= new Map<string, number[]>());
const MAX_TRACKED_KEYS = 5000;

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now: number = Date.now(),
): RateLimitResult {
  const timestamps = (store.get(key) ?? []).filter((timestamp) => now - timestamp < windowMs);

  if (timestamps.length >= limit) {
    const oldest = timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    store.set(key, timestamps);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  timestamps.push(now);
  store.set(key, timestamps);

  if (store.size > MAX_TRACKED_KEYS) {
    for (const [storedKey, storedTimestamps] of store) {
      if (!storedTimestamps.some((timestamp) => now - timestamp < windowMs)) {
        store.delete(storedKey);
      }
    }
  }

  return { allowed: true, remaining: Math.max(0, limit - timestamps.length), retryAfterSeconds: 0 };
}

export function resetRateLimitStore() {
  store.clear();
}
