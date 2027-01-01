import { attempt, filter, get, includes, isError, isPlainObject, isString, uniq } from "lodash-es";

/** Where this device remembers the preview dialogs it has shown. */
export const PREVIEW_WELCOME_KEY = "logika-pratinjau-v1";

/** The parts (Tahap) whose preview dialog the reader has closed, and whether they asked never to see it again. */
export interface PreviewWelcomeRecord {
  readonly seenParts: readonly string[];
  readonly isSilenced: boolean;
}

const EMPTY_RECORD: PreviewWelcomeRecord = { seenParts: [], isSilenced: false };

/** Reads what was stored, treating anything unreadable as nothing seen yet. */
export function parsePreviewWelcome(stored: string | null): PreviewWelcomeRecord {
  if (!stored) return EMPTY_RECORD;
  const parsed: unknown = attempt(JSON.parse, stored);
  if (isError(parsed) || !isPlainObject(parsed)) return EMPTY_RECORD;
  const seenParts = filter(get(parsed, "seenParts"), isString);
  const isSilenced = get(parsed, "isSilenced") === true;
  return { seenParts, isSilenced };
}

/** Whether the dialog should greet the reader on this part: once per part, never after "Jangan tampilkan lagi". */
export const shouldWelcome = ({ seenParts, isSilenced }: PreviewWelcomeRecord, partSlug: string): boolean =>
  !isSilenced && !includes(seenParts, partSlug);

interface WelcomeClosing {
  readonly partSlug: string;
  readonly isNeverAgain: boolean;
}

/** The record after the reader closes the dialog on a part, ticking "Jangan tampilkan lagi" or not. */
export function recordWelcome(record: PreviewWelcomeRecord, { partSlug, isNeverAgain }: WelcomeClosing) {
  const seenParts = uniq([...record.seenParts, partSlug]);
  const isSilenced = record.isSilenced || isNeverAgain;
  const nextRecord: PreviewWelcomeRecord = { seenParts, isSilenced };
  return nextRecord;
}
