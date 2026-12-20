import Dexie, { type EntityTable } from "dexie";

/** The one learner-meta row: every learner has a single profile on their own device. */
export const LEARNER_PROFILE_ID = "profile";

const DATABASE_NAME = "LogikaAlmanacDB";
/** Version 2 adds the Ulang Ingat card schedule; the earlier tables keep their shape. */
const SCHEMA_VERSION = 2;
const TABLE_INDEXES = {
  completedPages: "key, sectionId, formatSlug, completedAt",
  activityLogs: "++id, createdAt",
  learnerMeta: "id",
  reviewCards: "cardId, dueDate",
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
  /** Missing on profiles stored before Ulang Ingat existed. */
  readonly reviewDays?: readonly string[];
}

/** When a glossary card of Ulang Ingat comes back, and how well the reader knew it so far. */
export interface ReviewCardRecord {
  /** The glossary entry id. */
  readonly cardId: string;
  /** Leitner box: 0 after a miss, one higher after every card the reader knew. */
  readonly box: number;
  /** YYYY-MM-DD */
  readonly dueDate: string;
}

class LogikaDatabase extends Dexie {
  completedPages!: EntityTable<CompletedPageRecord, "key">;
  activityLogs!: EntityTable<ActivityLogRecord, "id">;
  learnerMeta!: EntityTable<LearnerMetaRecord, "id">;
  reviewCards!: EntityTable<ReviewCardRecord, "cardId">;

  constructor() {
    super(DATABASE_NAME);
    const schemaVersion = this.version(SCHEMA_VERSION);
    schemaVersion.stores(TABLE_INDEXES);
  }
}

const isBrowser = typeof window !== "undefined";

export const database = isBrowser ? new LogikaDatabase() : null;
