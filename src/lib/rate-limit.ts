const WINDOW_MS = 15 * 60_000;
const MAX_ATTEMPTS = 10;
const MAX_KEYS = 5_000;

type Entry = { count: number; resetAt: number };

const store = globalThis as typeof globalThis & { maknuLoginLimit?: Map<string, Entry> };
const attempts = (store.maknuLoginLimit ??= new Map<string, Entry>());

function prune(now: number) {
  if (attempts.size < 200) return;
  for (const [key, entry] of attempts) {
    if (entry.resetAt <= now) attempts.delete(key);
  }
  if (attempts.size > MAX_KEYS) {
    const excess = attempts.size - MAX_KEYS;
    let removed = 0;
    for (const key of attempts.keys()) {
      attempts.delete(key);
      if (++removed >= excess) break;
    }
  }
}

export function checkLoginRateLimit(key: string): number {
  const now = Date.now();
  prune(now);
  const entry = attempts.get(key);
  if (!entry || entry.resetAt <= now) return 0;
  if (entry.count < MAX_ATTEMPTS) return 0;
  return Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
}

export function recordLoginFailure(key: string) {
  const now = Date.now();
  prune(now);
  const entry = attempts.get(key);
  if (!entry || entry.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }
  entry.count += 1;
}

export function clearLoginFailures(key: string) {
  attempts.delete(key);
}
