import { Router } from "express";
import { db, bookingsTable, propertiesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../lib/auth";
import { CreateBookingBody } from "@workspace/api-zod";

const router = Router();

router.get("/bookings", requireAuth, async (req, res) => {
  const user = (req as any).user;
  const rows = await db
    .select({
      id: bookingsTable.id,
      propertyId: bookingsTable.propertyId,
      title: propertiesTable.title,
      startDate: bookingsTable.startDate,
      endDate: bookingsTable.endDate,
      totalPrice: bookingsTable.totalPrice,
      status: bookingsTable.status,
    })
    .from(bookingsTable)
    .leftJoin(propertiesTable, eq(bookingsTable.propertyId, propertiesTable.id))
    .where(eq(bookingsTable.userId, user.id));

  res.json({
    bookings: rows.map((b: any) => ({
      id: b.id,
      property_id: b.propertyId,
      title: b.title || "عقار",
      start_date: b.startDate,
      end_date: b.endDate,
      total_price: Number(b.totalPrice),
      status: b.status,
    })),
  });
});

router.post("/bookings", requireAuth, async (req, res) => {
  const user = (req as any).user;
  const parsed = CreateBookingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "بيانات غير صحيحة" });
    return;
  }
  const { property_id, start_date, end_date } = parsed.data;

  const [property] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, property_id));
  if (!property) {
    res.status(404).json({ message: "العقار غير موجود" });
    return;
  }

  const d0 = new Date(start_date);
  const d1 = new Date(end_date);
  const nights = Math.max(1, Math.ceil((d1.getTime() - d0.getTime()) / 86400000));
  const totalPrice = nights * Number(property.pricePerNight);

  const [booking] = await db
    .insert(bookingsTable)
    .values({
      propertyId: property_id,
      userId: user.id,
      startDate: start_date,
      endDate: end_date,
      totalPrice: String(totalPrice),
    })
    .returning();

  res.json({
    id: booking.id,
    property_id: booking.propertyId,
    title: property.title,
    start_date: booking.startDate,
    end_date: booking.endDate,
    total_price: Number(booking.totalPrice),
    status: booking.status,
  });
});

export default router;
