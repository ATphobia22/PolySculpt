import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPresetSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/presets", async (_req, res, next) => {
    try {
      const presets = await storage.listPresets();
      res.json(presets);
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/presets", async (req, res, next) => {
    try {
      const parsed = insertPresetSchema.parse(req.body);
      const created = await storage.createPreset(parsed);
      res.status(201).json(created);
    } catch (err: any) {
      if (err?.name === "ZodError") {
        res.status(400).json({ message: "Invalid preset payload", issues: err.issues });
        return;
      }
      next(err);
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
