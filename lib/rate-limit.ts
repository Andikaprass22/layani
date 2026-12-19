type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const store = new Map<string, RateLimitEntry>();

export function checkRateLimit(
  key: string,
  limit = 20,
  windowMs = 60_000,
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  if (store.size > 500) {
    for (const [entryKey, entry] of store.entries()) {
      if (now >= entry.resetAt) {
        store.delete(entryKey);
      }
    }
  }
  const current = store.get(key);

  if (!current || now >= current.resetAt) {
    const next: RateLimitEntry = { count: 1, resetAt: now + windowMs };
    store.set(key, next);
    return { allowed: true, remaining: limit - 1, resetAt: next.resetAt };
  }

  if (current.count >= limit) {
    console.log("[rate-limit] Limit exceeded for key prefix:", key.slice(0, 12));
    return { allowed: false, remaining: 0, resetAt: current.resetAt };
  }

  current.count += 1;
  store.set(key, current);
  return {
    allowed: true,
    remaining: limit - current.count,
    resetAt: current.resetAt,
  };
}
