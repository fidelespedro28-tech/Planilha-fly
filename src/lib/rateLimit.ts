// In-memory rate limiting bucket store to prevent click spam, double submit, and flood
const buckets = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, limit = 10, windowMs = 60000): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || now > bucket.reset) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return true; // Allowed
  }

  if (bucket.count >= limit) {
    return false; // Blocked
  }

  bucket.count++;
  return true;
}
