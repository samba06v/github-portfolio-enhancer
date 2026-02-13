import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { analyzeGitHubProfile } from "./github-analyzer";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get(api.analyses.list.path, async (_req, res) => {
    try {
      const analyses = await storage.getAnalyses();
      res.json(analyses);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch analyses" });
    }
  });

  app.get(api.analyses.get.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid analysis ID" });
      }
      const analysis = await storage.getAnalysis(id);
      if (!analysis) {
        return res.status(404).json({ message: "Analysis not found" });
      }
      res.json(analysis);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch analysis" });
    }
  });

  app.post(api.analyses.create.path, async (req, res) => {
    try {
      const input = api.analyses.create.input.parse(req.body);
      const username = input.githubUsername.trim().replace(/^@/, "");

      const analysisData = await analyzeGitHubProfile(username);
      const analysis = await storage.createAnalysis(analysisData);

      res.status(201).json(analysis);
    } catch (err: any) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join("."),
        });
      }
      if (err.message?.includes("not found")) {
        return res.status(404).json({ message: err.message });
      }
      if (err.message?.includes("rate limit")) {
        return res.status(429).json({ message: err.message });
      }
      res.status(500).json({ message: err.message || "Failed to analyze profile" });
    }
  });

  app.delete(api.analyses.delete.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid analysis ID" });
      }
      await storage.deleteAnalysis(id);
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ message: "Failed to delete analysis" });
    }
  });

  return httpServer;
}
