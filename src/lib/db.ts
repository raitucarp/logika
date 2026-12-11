import Dexie, { type EntityTable } from "dexie";

export interface CompletedPageRecord {
  key: string; // `${sectionId}:${formatSlug}`
  sectionId: string;
  formatSlug: string;
  xpAwarded: number;
  completedAt: string;
}

export interface ActivityLogRecord {
  id?: number;
  action: string;
  xp: number;
  createdAt: string;
}

export interface LearnerMetaRecord {
  id: string; // "profile"
  totalXp: number;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  streakFreezeAvailable: number;
  unlockedBadges: string[];
  interactiveChallengesSolved: string[];
}

class LogikaDatabase extends Dexie {
  completedPages!: EntityTable<CompletedPageRecord, "key">;
  activityLogs!: EntityTable<ActivityLogRecord, "id">;
  learnerMeta!: EntityTable<LearnerMetaRecord, "id">;

  constructor() {
    super("LogikaAlmanacDB");
    this.version(1).stores({
      completedPages: "key, sectionId, formatSlug, completedAt",
      activityLogs: "++id, createdAt",
      learnerMeta: "id",
    });
  }
}

export const db = typeof window !== "undefined" ? new LogikaDatabase() : null;
