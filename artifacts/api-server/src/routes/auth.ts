import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { createToken, hashPassword } from "../lib/auth";
import { RegisterBody, LoginBody } from "@workspace/api-zod";

const router = Router();

router.post("/auth/register", async (req, res) => {
  const parsed = RegisterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "بيانات غير صحيحة" });
    return;
  }
  const { name, phone, email, password, role } = parsed.data;
  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (existing.length > 0) {
    res.status(400).json({ message: "البريد مسجل مسبقاً" });
    return;
  }
  const passwordHash = await hashPassword(password);
  const [user] = await db
    .insert(usersTable)
    .values({ name, phone: phone || null, email, passwordHash, role: role || "tenant" })
    .returning();
  const token = createToken(user.id, user.email);
  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role, plan: user.plan },
  });
});

router.post("/auth/login", async (req, res) => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "بيانات غير صحيحة" });
    return;
  }
  const { email, password } = parsed.data;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!user) {
    res.status(401).json({ message: "البريد أو كلمة المرور غلط" });
    return;
  }
  const passwordHash = await hashPassword(password);
  if (user.passwordHash !== passwordHash) {
    res.status(401).json({ message: "البريد أو كلمة المرور غلط" });
    return;
  }
  const token = createToken(user.id, user.email);
  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role, plan: user.plan },
  });
});

export default router;
