import { pgTable, text, serial, timestamp, integer, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { propertiesTable } from "./properties";

export const reviewsTable = pgTable("reviews", {
  id: serial("id").primaryKey(),
  rating: doublePrecision("rating").notNull(),
  comment: text("comment"),
  userId: integer("user_id").references(() => usersTable.id),
  propertyId: integer("property_id").references(() => propertiesTable.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertReviewSchema = createInsertSchema(reviewsTable).omit({ id: true, createdAt: true });
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Review = typeof reviewsTable.$inferSelect;
