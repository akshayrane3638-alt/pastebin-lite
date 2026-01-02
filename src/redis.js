import Redis from "ioredis";

export const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379", {
  maxRetriesPerRequest: 2,
  enableReadyCheck: false,
  enableOfflineQueue: false,
  retryStrategy: (times) => {
    if (times > 5) return null;
    return Math.min(times * 100, 3000);
  }
});

redis.on("error", (err) => {
  console.warn("⚠️  Redis connection warning:", err.message);
});

redis.on("connect", () => {
  console.log("✅ Connected to Redis");
});
