import { Router } from "express";
import { db, quizResultsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../lib/auth";
import { SaveQuizResultBody } from "@workspace/api-zod";

const router = Router();

router.post("/quiz-results", requireAuth, async (req, res) => {
  const user = (req as any).user;
  const parsed = SaveQuizResultBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "بيانات غير صحيحة" });
    return;
  }
  const { purpose, budget, distance, privacy, lifestyle, recommendation, scoreSummary } = parsed.data;

  const [result] = await db
    .insert(quizResultsTable)
    .values({
      userId: user.id,
      purpose: purpose || null,
      budget: budget || null,
      distance: distance || null,
      privacy: privacy || null,
      lifestyle: lifestyle || null,
      recommendation,
      scoreSummary: scoreSummary || null,
    })
    .returning();

  res.json({
    id: result.id,
    recommendation: result.recommendation,
    budget: result.budget,
    purpose: result.purpose,
    privacy: result.privacy,
    lifestyle: result.lifestyle,
    distance: result.distance,
    score_summary: result.scoreSummary,
  });
});

export default router;
