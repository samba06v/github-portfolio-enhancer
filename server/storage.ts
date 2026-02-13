import type { InsertAnalysis, Analysis } from "@shared/schema";

export interface IStorage {
  getAnalyses(): Promise<Analysis[]>;
  getAnalysis(id: number): Promise<Analysis | undefined>;
  createAnalysis(data: InsertAnalysis): Promise<Analysis>;
  deleteAnalysis(id: number): Promise<void>;
}

export class MemoryStorage implements IStorage {
  private analyses: Analysis[] = [];
  private nextId = 1;

  async getAnalyses(): Promise<Analysis[]> {
    return [...this.analyses].sort(
      (a, b) =>
        new Date(b.analyzedAt!).getTime() - new Date(a.analyzedAt!).getTime()
    ).slice(0, 20);
  }

  async getAnalysis(id: number): Promise<Analysis | undefined> {
    return this.analyses.find((a) => a.id === id);
  }

  async createAnalysis(data: InsertAnalysis): Promise<Analysis> {
    const analysis: Analysis = {
      ...data,
      id: this.nextId++,
      analyzedAt: new Date(),
      publicRepos: data.publicRepos ?? 0,
      followers: data.followers ?? 0,
      following: data.following ?? 0,
      avatarUrl: data.avatarUrl ?? null,
      profileUrl: data.profileUrl ?? null,
      name: data.name ?? null,
      bio: data.bio ?? null,
    };
    this.analyses.push(analysis);
    return analysis;
  }

  async deleteAnalysis(id: number): Promise<void> {
    this.analyses = this.analyses.filter((a) => a.id !== id);
  }
}

export const storage = new MemoryStorage();
