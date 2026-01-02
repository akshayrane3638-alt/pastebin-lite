import { Router } from "express";
import { redis } from "../redis.js";
import { now } from "../utils/time.js";
import { escapeHtml } from "../utils/escapeHtml.js";

const router = Router();

router.get("/:id", async (req, res) => {
  const key = `paste:${req.params.id}`;
  const raw = await redis.get(key);

  if (!raw) {
    return res.status(404).send("Not found");
  }

  const data = JSON.parse(raw);
  const currentTime = now(req);

  if (data.expires_at && currentTime >= data.expires_at) {
    return res.status(404).send("Expired");
  }

  if (data.remaining_views !== null) {
    if (data.remaining_views <= 0) {
      return res.status(404).send("View limit exceeded");
    }
    data.remaining_views -= 1;
    await redis.set(key, JSON.stringify(data));
  }

  res.send(`
    <html>
      <body>
        <pre>${escapeHtml(data.content)}</pre>
      </body>
    </html>
  `);
});

export default router;
