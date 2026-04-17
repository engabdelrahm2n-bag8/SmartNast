import { Router } from "express";
import { db, messagesTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../lib/auth";
import { SendMessageBody } from "@workspace/api-zod";

const router = Router();

router.get("/messages/:propertyId", requireAuth, async (req, res) => {
  const propertyId = Number(req.params.propertyId);
  const rows = await db
    .select({
      id: messagesTable.id,
      body: messagesTable.body,
      fromUserId: messagesTable.fromUserId,
      fromName: usersTable.name,
      propertyId: messagesTable.propertyId,
    })
    .from(messagesTable)
    .leftJoin(usersTable, eq(messagesTable.fromUserId, usersTable.id))
    .where(eq(messagesTable.propertyId, propertyId));

  res.json({
    messages: rows.map((m: any) => ({
      id: m.id,
      body: m.body,
      from_user_id: m.fromUserId,
      from_name: m.fromName || "مستخدم",
      property_id: m.propertyId,
    })),
  });
});

router.post("/messages", requireAuth, async (req, res) => {
  const user = (req as any).user;
  const parsed = SendMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "بيانات غير صحيحة" });
    return;
  }
  const { property_id, body } = parsed.data;
  const [message] = await db
    .insert(messagesTable)
    .values({ body, fromUserId: user.id, propertyId: property_id })
    .returning();

  const [userData] = await db.select().from(usersTable).where(eq(usersTable.id, user.id));

  res.json({
    id: message.id,
    body: message.body,
    from_user_id: message.fromUserId,
    from_name: userData?.name || "مستخدم",
    property_id: message.propertyId,
  });
});

export default router;
