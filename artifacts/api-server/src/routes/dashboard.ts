import { Router } from "express";
import { db, usersTable, quizResultsTable, bookingsTable, favoritesTable, propertiesTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import { requireAuth } from "../lib/auth";

const router = Router();

router.get("/dashboard", requireAuth, async (req, res) => {
  const user = (req as any).user;

  const [userData] = await db.select().from(usersTable).where(eq(usersTable.id, user.id));
  if (!userData) {
    res.status(404).json({ message: "المستخدم غير موجود" });
    return;
  }

  const history = await db
    .select()
    .from(quizResultsTable)
    .where(eq(quizResultsTable.userId, user.id))
    .limit(5);

  const [bookingCount] = await db
    .select({ value: count() })
    .from(bookingsTable)
    .where(eq(bookingsTable.userId, user.id));

  const [favoriteCount] = await db
    .select({ value: count() })
    .from(favoritesTable)
    .where(eq(favoritesTable.userId, user.id));

  const [propertyCount] = await db
    .select({ value: count() })
    .from(propertiesTable)
    .where(eq(propertiesTable.ownerId, user.id));

  res.json({
    user: {
      id: userData.id,
      name: userData.name,
      email: userData.email,
      role: userData.role,
      plan: userData.plan,
    },
    history: history.map((h: any) => ({
      id: h.id,
      recommendation: h.recommendation,
      budget: h.budget,
      purpose: h.purpose,
      privacy: h.privacy,
      lifestyle: h.lifestyle,
      distance: h.distance,
      score_summary: h.scoreSummary,
    })),
    stats: {
      totalBookings: Number(bookingCount?.value || 0),
      totalFavorites: Number(favoriteCount?.value || 0),
      totalProperties: Number(propertyCount?.value || 0),
    },
  });
});

router.post("/payments", requireAuth, async (req, res) => {
  const user = (req as any).user;
  const { plan } = req.body;
  if (!plan) {
    res.status(400).json({ message: "الباقة مطلوبة" });
    return;
  }
  await db.update(usersTable).set({ plan }).where(eq(usersTable.id, user.id));
  res.json({ success: true, plan });
});

router.post("/support", async (req, res) => {
  const { subject, message } = req.body;
  if (!subject || !message) {
    res.status(400).json({ message: "بيانات ناقصة" });
    return;
  }
  res.json({ success: true });
});

export default router;
