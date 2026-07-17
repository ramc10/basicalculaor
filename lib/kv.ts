import { Redis } from "@upstash/redis";

interface KV {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown, ttlSeconds: number): Promise<void>;
  del(key: string): Promise<void>;
}

class MemoryKV implements KV {
  private store: Map<string, { value: unknown; expiresAt: number }>;

  constructor() {
    const g = globalThis as unknown as {
      __fmMemoryStore?: Map<string, { value: unknown; expiresAt: number }>;
    };
    if (!g.__fmMemoryStore) {
      g.__fmMemoryStore = new Map();
    }
    this.store = g.__fmMemoryStore;
  }

  async get<T>(key: string): Promise<T | null> {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return structuredClone(entry.value) as T;
  }

  async set(key: string, value: unknown, ttlSeconds: number): Promise<void> {
    this.store.set(key, {
      value: structuredClone(value),
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }

  async del(key: string): Promise<void> {
    this.store.delete(key);
  }
}

class RedisKV implements KV {
  constructor(private client: Redis) {}

  async get<T>(key: string): Promise<T | null> {
    const value = await this.client.get<T>(key);
    return value ?? null;
  }

  async set(key: string, value: unknown, ttlSeconds: number): Promise<void> {
    await this.client.set(key, value, { ex: ttlSeconds });
  }

  async del(key: string): Promise<void> {
    await this.client.del(key);
  }
}

let kvInstance: KV | null = null;

export function getKV(): KV {
  if (kvInstance) return kvInstance;

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (url && token) {
    kvInstance = new RedisKV(new Redis({ url, token }));
  } else {
    kvInstance = new MemoryKV();
  }

  return kvInstance;
}
