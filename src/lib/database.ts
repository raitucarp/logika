import Dexie, { type EntityTable } from "dexie";

/** The one learner-meta row: every learner has a single profile on their own device. */
export const LEARNER_PROFILE_ID = "profile";

const DATABASE_NAME = "LogikaAlmanacDB";
const SCHEMA_VERSION = 1;
const TABLE_INDEXES = {
  completedPages: "key, sectionId, formatSlug, completedAt",
  activityLogs: "++id, createdAt",
  learnerMeta: "id",
};

export interface CompletedPageRecord {
  /** `${sectionId}:${formatSlug}`, see completion-key.ts. */
  readonly key: string;
  readonly sectionId: string;
  readonly formatSlug: string;
  readonly xpAwarded: number;
  readonly completedAt: string;
}

export interface ActivityLogRecord {
  readonly id?: number;
  readonly action: string;
  readonly xp: number;
  readonly createdAt: string;
}

export interface LearnerMetaRecord {
  readonly id: typeof LEARNER_PROFILE_ID;
  readonly totalXp: number;
  readonly streakDays: number;
  /** YYYY-MM-DD */
  readonly lastActiveDate: string;
  readonly streakFreezeAvailable: number;
  readonly unlockedBadges: readonly string[];
  readonly interactiveChallengesSolved: readonly string[];
}

class LogikaDatabase extends Dexie {
  completedPages!: EntityTable<CompletedPageRecord, "key">;
  activityLogs!: EntityTable<ActivityLogRecord, "id">;
  learnerMeta!: EntityTable<LearnerMetaRecord, "id">;

  constructor() {
    super(DATABASE_NAME);
    const schemaVersion = this.version(SCHEMA_VERSION);
    schemaVersion.stores(TABLE_INDEXES);
  }
}

const isBrowser = typeof window !== "undefined";

export const database = isBrowser ? new LogikaDatabase() : null;
