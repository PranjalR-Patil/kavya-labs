/**
 * Lightweight in-memory sliding-window rate limiter for public form endpoints.
 *
 * Note: In serverless deployments (such as Vercel), each warm instance maintains
 * its own map. This provides practical per-instance throttling with zero extra
 * infrastructure. For distributed strict limits in production, pair with Redis
 * or Vercel Firewall / Upstash Rate Limit.
 */

const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 5;
const MAX_STORE_SIZE = 5000;

const globalForRateLimit = globalThis;

if (!globalForRateLimit._kavyaRateLimitStore) {
  globalForRateLimit._kavyaRateLimitStore = new Map();
}

const store = globalForRateLimit._kavyaRateLimitStore;

function pruneExpired(now) {
  if (store.size < MAX_STORE_SIZE) return;
  for (const [key, timestamps] of store.entries()) {
    const recent = timestamps.filter((ts) => now - ts < WINDOW_MS);
    if (recent.length === 0) {
      store.delete(key);
    } else {
      store.set(key, recent);
    }
  }
}

export function getClientIdentifier(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim().slice(0, 64);
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    return realIp.trim().slice(0, 64);
  }
  return "anonymous";
}

export function checkRateLimit(identifier, options = {}) {
  const windowMs = options.windowMs ?? WINDOW_MS;
  const maxRequests = options.maxRequests ?? MAX_REQUESTS_PER_WINDOW;
  const now = Date.now();

  pruneExpired(now);

  const existing = store.get(identifier) || [];
  const recent = existing.filter((ts) => now - ts < windowMs);

  if (recent.length >= maxRequests) {
    const oldest = recent[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    store.set(identifier, recent);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  recent.push(now);
  store.set(identifier, recent);

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - recent.length),
    retryAfterSeconds: 0,
  };
}
