import type { ActivityLogRecord, CompletedPageRecord, LearnerMetaRecord } from "@/lib/db";

/** An in-memory stand-in for the Dexie tables the gamification code reads and writes. */
export function createFakeDatabase() {
  const metaRows = new Map<string, LearnerMetaRecord>();
  const pageRows = new Map<string, CompletedPageRecord>();
  const activityRows: ActivityLogRecord[] = [];

  const learnerMeta = {
    get: async (id: string) => metaRows.get(id),
    put: async (row: LearnerMetaRecord) => void metaRows.set(row.id, row),
  };
  const completedPages = {
    toArray: async () => [...pageRows.values()],
    put: async (row: CompletedPageRecord) => void pageRows.set(row.key, row),
    bulkPut: async (rows: readonly CompletedPageRecord[]) => rows.forEach((row) => pageRows.set(row.key, row)),
  };
  const activityLogs = { add: async (row: ActivityLogRecord) => void activityRows.push(row) };
  const clear = () => {
    metaRows.clear();
    pageRows.clear();
    activityRows.length = 0;
  };

  return { db: { learnerMeta, completedPages, activityLogs }, metaRows, pageRows, activityRows, clear };
}
