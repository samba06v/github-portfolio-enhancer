import { pgTable, text, serial, integer, json, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const analyses = pgTable("analyses", {
  id: serial("id").primaryKey(),
  githubUsername: text("github_username").notNull(),
  avatarUrl: text("avatar_url"),
  profileUrl: text("profile_url"),
  name: text("name"),
  bio: text("bio"),
  publicRepos: integer("public_repos").default(0),
  followers: integer("followers").default(0),
  following: integer("following").default(0),
  overallScore: integer("overall_score").notNull(),
  documentationScore: integer("documentation_score").notNull(),
  codeStructureScore: integer("code_structure_score").notNull(),
  consistencyScore: integer("consistency_score").notNull(),
  organizationScore: integer("organization_score").notNull(),
  impactScore: integer("impact_score").notNull(),
  technicalDepthScore: integer("technical_depth_score").notNull(),
  strengths: json("strengths").$type<string[]>().notNull(),
  redFlags: json("red_flags").$type<string[]>().notNull(),
  recommendations: json("recommendations").$type<string[]>().notNull(),
  topLanguages: json("top_languages").$type<Record<string, number>>().notNull(),
  repoDetails: json("repo_details").$type<RepoDetail[]>().notNull(),
  analyzedAt: timestamp("analyzed_at").defaultNow(),
});

export interface RepoDetail {
  name: string;
  description: string | null;
  language: string | null;
  stars: number;
  forks: number;
  hasReadme: boolean;
  hasLicense: boolean;
  lastUpdated: string;
  score: number;
  suggestions: string[];
}

export const insertAnalysisSchema = createInsertSchema(analyses).omit({
  id: true,
  analyzedAt: true,
});

export type Analysis = typeof analyses.$inferSelect;
export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;

export type CreateAnalysisRequest = { githubUsername: string };
export type AnalysisResponse = Analysis;
export type AnalysisListResponse = Analysis[];

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
