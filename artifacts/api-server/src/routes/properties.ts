import { Router } from "express";
import { db, propertiesTable, reviewsTable, usersTable } from "@workspace/db";
import { eq, ilike, gte, lte, and, sql, desc, asc, or } from "drizzle-orm";
import { getAuthUser, requireAuth } from "../lib/auth";
import { ListPropertiesQueryParams, CreatePropertyBody, CreateReviewBody } from "@workspace/api-zod";

const router = Router();

router.get("/properties", async (req, res) => {
  const parsed = ListPropertiesQueryParams.safeParse(req.query);
  const params = parsed.success ? parsed.data : {};
  const { q, city, minPrice, maxPrice, rooms, minRating, sort } = params;

  const conditions: any[] = [];

  if (q) {
    conditions.push(
      or(
        ilike(propertiesTable.title, `%${q}%`),
        ilike(propertiesTable.city, `%${q}%`),
        ilike(propertiesTable.description, `%${q}%`),
      ),
    );
  }

  if (city) {
    conditions.push(ilike(propertiesTable.city, `%${city}%`));
  }

  if (minPrice !== undefined) {
    conditions.push(gte(propertiesTable.pricePerNight, String(minPrice)));
  }

  if (maxPrice !== undefined) {
    conditions.push(lte(propertiesTable.pricePerNight, String(maxPrice)));
  }

  if (rooms !== undefined) {
    conditions.push(eq(propertiesTable.rooms, rooms));
  }

  if (minRating !== undefined) {
    conditions.push(gte(propertiesTable.ratingAvg, minRating));
  }

  let query = db.select().from(propertiesTable);
  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }

  let rows;
  if (sort === "price_asc") {
    rows = await (query as any).orderBy(asc(propertiesTable.pricePerNight));
  } else if (sort === "price_desc") {
    rows = await (query as any).orderBy(desc(propertiesTable.pricePerNight));
  } else {
    rows = await (query as any).orderBy(desc(propertiesTable.ratingAvg));
  }

  res.json({
    properties: rows.map((p: any) => ({
      id: p.id,
      title: p.title,
      description: p.description,
      city: p.city,
      address: p.address,
      price_per_night: Number(p.pricePerNight),
      rooms: p.rooms,
      image_url: p.imageUrl,
      lat: p.lat,
      lng: p.lng,
      rating_avg: p.ratingAvg,
      owner_id: p.ownerId,
    })),
  });
});

router.get("/properties/suggest", async (req, res) => {
  const q = String(req.query.q || "");
  if (!q || q.length < 2) {
    res.json({ suggestions: [] });
    return;
  }
  const rows = await db
    .select({ title: propertiesTable.title, city: propertiesTable.city })
    .from(propertiesTable)
    .where(
      or(
        ilike(propertiesTable.title, `%${q}%`),
        ilike(propertiesTable.city, `%${q}%`),
      ),
    )
    .limit(10);

  const suggestions = [...new Set(rows.flatMap((r: any) => [r.title, r.city]))].slice(0, 5);
  res.json({ suggestions });
});

router.get("/properties/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [property] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, id));
  if (!property) {
    res.status(404).json({ message: "العقار غير موجود" });
    return;
  }

  let owner = null;
  if (property.ownerId) {
    const [ownerRow] = await db.select().from(usersTable).where(eq(usersTable.id, property.ownerId));
    if (ownerRow) {
      owner = { id: ownerRow.id, name: ownerRow.name, email: ownerRow.email, role: ownerRow.role };
    }
  }

  const reviews = await db
    .select({
      id: reviewsTable.id,
      rating: reviewsTable.rating,
      comment: reviewsTable.comment,
      userId: reviewsTable.userId,
      userName: usersTable.name,
    })
    .from(reviewsTable)
    .leftJoin(usersTable, eq(reviewsTable.userId, usersTable.id))
    .where(eq(reviewsTable.propertyId, id));

  res.json({
    property: {
      id: property.id,
      title: property.title,
      description: property.description,
      city: property.city,
      address: property.address,
      price_per_night: Number(property.pricePerNight),
      rooms: property.rooms,
      image_url: property.imageUrl,
      lat: property.lat,
      lng: property.lng,
      rating_avg: property.ratingAvg,
      owner_id: property.ownerId,
    },
    owner,
    reviews: reviews.map((r: any) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      user_id: r.userId,
      user_name: r.userName || "مستخدم",
      property_id: id,
    })),
  });
});

router.post("/properties", requireAuth, async (req, res) => {
  const parsed = CreatePropertyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "بيانات غير صحيحة" });
    return;
  }
  const user = (req as any).user;
  const { title, description, city, address, price_per_night, rooms, image_url, lat, lng } = parsed.data;

  const [property] = await db
    .insert(propertiesTable)
    .values({
      title,
      description: description || null,
      city,
      address: address || null,
      pricePerNight: String(price_per_night),
      rooms: rooms,
      imageUrl: image_url || null,
      lat: lat || null,
      lng: lng || null,
      ownerId: user.id,
    })
    .returning();

  res.json({
    id: property.id,
    title: property.title,
    description: property.description,
    city: property.city,
    address: property.address,
    price_per_night: Number(property.pricePerNight),
    rooms: property.rooms,
    image_url: property.imageUrl,
    lat: property.lat,
    lng: property.lng,
    rating_avg: property.ratingAvg,
    owner_id: property.ownerId,
  });
});

router.post("/properties/:id/reviews", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const user = (req as any).user;
  const parsed = CreateReviewBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "بيانات غير صحيحة" });
    return;
  }
  const { rating, comment } = parsed.data;

  const [review] = await db
    .insert(reviewsTable)
    .values({ rating, comment: comment || null, userId: user.id, propertyId: id })
    .returning();

  const allReviews = await db.select({ rating: reviewsTable.rating }).from(reviewsTable).where(eq(reviewsTable.propertyId, id));
  const avg = allReviews.reduce((sum: number, r: any) => sum + r.rating, 0) / allReviews.length;
  await db.update(propertiesTable).set({ ratingAvg: avg }).where(eq(propertiesTable.id, id));

  const [userData] = await db.select().from(usersTable).where(eq(usersTable.id, user.id));

  res.json({
    id: review.id,
    rating: review.rating,
    comment: review.comment,
    user_id: review.userId,
    user_name: userData?.name || "مستخدم",
    property_id: id,
  });
});

export default router;
