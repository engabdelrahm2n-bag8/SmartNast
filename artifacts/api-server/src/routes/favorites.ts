import { Router } from "express";
import { db, favoritesTable, propertiesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../lib/auth";

const router = Router();

router.get("/favorites", requireAuth, async (req, res) => {
  const user = (req as any).user;
  const rows = await db
    .select({
      id: propertiesTable.id,
      title: propertiesTable.title,
      description: propertiesTable.description,
      city: propertiesTable.city,
      address: propertiesTable.address,
      pricePerNight: propertiesTable.pricePerNight,
      rooms: propertiesTable.rooms,
      imageUrl: propertiesTable.imageUrl,
      lat: propertiesTable.lat,
      lng: propertiesTable.lng,
      ratingAvg: propertiesTable.ratingAvg,
      ownerId: propertiesTable.ownerId,
    })
    .from(favoritesTable)
    .leftJoin(propertiesTable, eq(favoritesTable.propertyId, propertiesTable.id))
    .where(eq(favoritesTable.userId, user.id));

  res.json({
    favorites: rows.map((p: any) => ({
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

router.post("/favorites/:propertyId", requireAuth, async (req, res) => {
  const user = (req as any).user;
  const propertyId = Number(req.params.propertyId);

  const existing = await db
    .select()
    .from(favoritesTable)
    .where(and(eq(favoritesTable.userId, user.id), eq(favoritesTable.propertyId, propertyId)));

  if (existing.length > 0) {
    await db
      .delete(favoritesTable)
      .where(and(eq(favoritesTable.userId, user.id), eq(favoritesTable.propertyId, propertyId)));
    res.json({ favorited: false });
  } else {
    await db.insert(favoritesTable).values({ userId: user.id, propertyId });
    res.json({ favorited: true });
  }
});

export default router;
