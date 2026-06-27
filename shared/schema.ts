import { pgTable, text, serial, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const presets = pgTable("presets", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  shape: text("shape").notNull(),
  params: jsonb("params").notNull(), // recursionDepth, scaleFactor, symmetry, colorScheme, etc.
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPresetSchema = createInsertSchema(presets).pick({
  name: true,
  shape: true,
  params: true,
});

export type InsertPreset = z.infer<typeof insertPresetSchema>;
export type Preset = typeof presets.$inferSelect;
