import express from "express";
import { prisma, redis } from "../utils/clients";

const router = express.Router();

// POST /api/leaderboard/submit
router.post("/submit", async (req, res) => {
  const { user_id, score } = req.body;
  if (!user_id || typeof score !== "number")
    return res.status(400).json({ error: "invalid input" });
  try {
    // Insert session and update leaderboard atomically
    const p = prisma!;
    await p.$transaction(async (tx) => {
      await tx.gameSession.create({
        data: { userId: user_id, score, gameMode: "solo" },
      });

      // Upsert leaderboard entry: increment totalScore
      const existing = await tx.leaderboard.findUnique({
        where: { userId: user_id },
      });
      if (existing) {
        await tx.leaderboard.update({
          where: { userId: user_id },
          data: { totalScore: { increment: score } },
        });
      } else {
        await tx.leaderboard.create({
          data: { userId: user_id, totalScore: score },
        });
      }
    });

    // Invalidate top cache
    try {
      await (redis as any).del("leaderboard:top10");
    } catch {}

    return res.json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "server error" });
  }
});

// GET /api/leaderboard/top
router.get("/top", async (req, res) => {
  try {
    const r = redis as any;
    const cache = r && (await r.get("leaderboard:top10"));
    if (cache) return res.json(JSON.parse(cache));

    const p = prisma!;
    const rows = await p.leaderboard.findMany({
      orderBy: { totalScore: "desc" },
      take: 10,
      include: { user: true },
    });
    const result = rows.map((r) => ({
      user_id: r.userId,
      username: r.user.username,
      total_score: r.totalScore,
    }));

    if (r) await r.set("leaderboard:top10", JSON.stringify(result), "EX", 10); // short TTL
    return res.json(result);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "server error" });
  }
});

// GET /api/leaderboard/rank/:user_id
router.get("/rank/:user_id", async (req, res) => {
  const userId = Number(req.params.user_id);
  if (!userId) return res.status(400).json({ error: "invalid user id" });
  try {
    const r = redis as any;
    const cacheKey = `leaderboard:rank:${userId}`;
    const cache = r && (await r.get(cacheKey));
    if (cache) return res.json(JSON.parse(cache));

    const p = prisma!;
    // Fetch total score from leaderboard
    const entry = await p.leaderboard.findUnique({ where: { userId } });
    if (!entry) return res.status(404).json({ error: "no entry" });

    // Calculate rank: count how many have a strictly higher score
    const higher = await p.leaderboard.count({
      where: { totalScore: { gt: entry.totalScore } },
    });
    const rank = higher + 1;
    const result = { user_id: userId, total_score: entry.totalScore, rank };

    if (r) await r.set(cacheKey, JSON.stringify(result), "EX", 10);
    return res.json(result);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "server error" });
  }
});

export default router;
