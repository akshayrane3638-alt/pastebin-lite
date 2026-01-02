import { Router } from "express";
import { nanoid } from "nanoid";
import { redis } from "../redis.js";
import { now } from "../utils/time.js";

const router = Router();

router.post("/", async (req, res) => {
  const { content, ttl_seconds, max_views } = req.body;

  if (!content || typeof content !== "string") {
    return res.status(400).json({ error: "Invalid content" });
  }
  if (ttl_seconds !== undefined && (!Number.isInteger(ttl_seconds) || ttl_seconds < 1)) {
    return res.status(400).json({ error: "Invalid ttl_seconds" });
  }
  if (max_views !== undefined && (!Number.isInteger(max_views) || max_views < 1)) {
    return res.status(400).json({ error: "Invalid max_views" });
  }

  const id = nanoid(10);
  const expires_at = ttl_seconds ? now(req) + ttl_seconds * 1000 : null;

  const data = {
    content,
    expires_at,
    remaining_views: max_views ?? null
  };

  await redis.set(`paste:${id}`, JSON.stringify(data));

  res.json({
    id,
    url: `${req.protocol}://${req.get("host")}/p/${id}`
  });
});

router.get("/:id", async (req, res) => {
  const key = `paste:${req.params.id}`;
  const raw = await redis.get(key);

  if (!raw) {
    return res.status(404).json({ error: "Not found" });
  }

  const data = JSON.parse(raw);
  const currentTime = now(req);

  if (data.expires_at && currentTime >= data.expires_at) {
    return res.status(404).json({ error: "Expired" });
  }

  if (data.remaining_views !== null) {
    if (data.remaining_views <= 0) {
      return res.status(404).json({ error: "View limit exceeded" });
    }
    data.remaining_views -= 1;
    await redis.set(key, JSON.stringify(data));
  }

  res.json({
    content: data.content,
    remaining_views: data.remaining_views,
    expires_at: data.expires_at ? new Date(data.expires_at).toISOString() : null
  });
});

export default router;
