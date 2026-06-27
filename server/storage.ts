import { presets, type Preset, type InsertPreset } from "@shared/schema";
import { db } from "./db";
import { desc } from "drizzle-orm";

export interface IStorage {
  listPresets(): Promise<Preset[]>;
  createPreset(preset: InsertPreset): Promise<Preset>;
}

export class DbStorage implements IStorage {
  async listPresets(): Promise<Preset[]> {
    return db.select().from(presets).orderBy(desc(presets.createdAt));
  }

  async createPreset(preset: InsertPreset): Promise<Preset> {
    const [created] = await db.insert(presets).values(preset).returning();
    return created;
  }
}

export const storage = new DbStorage();
