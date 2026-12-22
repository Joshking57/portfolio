// Lightweight in-memory sliding-window rate limiter for Vercel serverless
// functions.Keys are never logged; old buckets are pruned to bound memory.
const buckets = new Map();
const MAX_BUCKETS = 5000;

export function rateLimit(key, { limit, windowMs }) {
  const now = Date.now();
  const cleanKey = String(key || "unknown").slice(0, 80);
  const hits = (buckets.get(cleanKey) || []).filter((ts) => now - ts < windowMs);

  if (hits.length >= limit) {
    buckets.set(cleanKey, hits);
    return {
      allowed: false,
      retryAfter: Math.max(1, Math.ceil((windowMs - (now - hits[0])) / 1000)),
    };
  }

  hits.push(now);
  buckets.set(cleanKey, hits);

  if (buckets.size > MAX_BUCKETS) {
    for (const [bucketKey, timestamps] of buckets) {
      if (!timestamps.length || now - timestamps[timestamps.length - 1] > windowMs) {
        buckets.delete(bucketKey);
      }
    }
    if (buckets.size > MAX_BUCKETS) buckets.delete(buckets.keys().next().value);
  }

  return { allowed: true };
}

export function clientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for") || "";
  const raw = forwarded.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
  return raw.replace(/[^a-zA-Z0-9.:_-]/g, "").slice(0, 64);
}
