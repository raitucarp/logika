/** Reads and writes the Ulang Ingat card schedule in the browser database. */
import { isProgressAllowed } from "@/lib/analytics/consent-store";
import { database, type ReviewCardRecord } from "@/lib/database";

const NO_RECORDS: readonly ReviewCardRecord[] = [];

export async function readReviewRecords(): Promise<readonly ReviewCardRecord[]> {
  if (!database) return NO_RECORDS;
  try {
    return await database.reviewCards.toArray();
  } catch {
    return NO_RECORDS;
  }
}

/** Kept only when the visitor allows progress to be saved, like every other piece of progress. */
export async function saveReviewRecord(record: ReviewCardRecord): Promise<void> {
  if (!database || !isProgressAllowed()) return;
  await database.reviewCards.put(record);
}
