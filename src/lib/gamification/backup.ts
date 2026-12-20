import { isArray, isNumber, isString, mapValues, pickBy } from "lodash-es";
import gamificationCopy from "@/data/copy/gamification.json";
import type { GamificationSnapshot } from "@/store/atoms";
import { loadGamificationSnapshot } from "./actions";
import { restoreSnapshot } from "./backup-restore";
import { readGameStarsBySlug, readSecrets, restoreLocalSignals } from "./badge-context";
import type { GameStarsBySlug } from "./points-earned";

type JsonRecord = Readonly<Record<string, unknown>>;

/** Version 2 also carries game stars and found secrets, which live outside the database and now earn points. */
const BACKUP_FORMAT_VERSION = 2;
const JSON_INDENT = 2;
const NO_JSON_FIELDS: JsonRecord = {};

const { backup } = gamificationCopy;

interface ProgressBackup {
  readonly version: number;
  readonly exportedAt: string;
  readonly data: GamificationSnapshot;
  readonly games: GameStarsBySlug;
  readonly secrets: readonly string[];
}

const isJsonRecord = (candidate: unknown): candidate is JsonRecord =>
  typeof candidate === "object" && candidate !== null;

/** Enough of a snapshot to restore: missing fields get their fallbacks in backup-restore.ts. */
const isRestorableSnapshot = (candidate: unknown): candidate is GamificationSnapshot =>
  isJsonRecord(candidate) && isNumber(candidate.totalXp);

const pickByLevelsField = (levelsField: unknown) => {
  const levels = isJsonRecord(levelsField) ? levelsField : NO_JSON_FIELDS;
  return pickBy(levels, isNumber);
};

/** Every game in the backup keeps its entry; levels that are not numbers are dropped. */
const gameStarsOf = (gamesField: unknown): GameStarsBySlug => {
  const games = isJsonRecord(gamesField) ? gamesField : NO_JSON_FIELDS;
  return mapValues(games, pickByLevelsField);
};

const secretsOf = (secretsField: unknown): string[] => (isArray(secretsField) ? secretsField.filter(isString) : []);

export async function exportProgressJson(): Promise<string> {
  const version = BACKUP_FORMAT_VERSION;
  const exportedAt = new Date().toISOString();
  const data = await loadGamificationSnapshot();
  const games = readGameStarsBySlug();
  const secrets = readSecrets();
  const progressBackup: ProgressBackup = { version, exportedAt, data, games, secrets };
  return JSON.stringify(progressBackup, null, JSON_INDENT);
}

export async function importProgressJson(backupJson: string): Promise<GamificationSnapshot> {
  const parsedBackup: unknown = JSON.parse(backupJson);
  const backupFields = isJsonRecord(parsedBackup) ? parsedBackup : NO_JSON_FIELDS;
  const { data: backupSnapshot, games: gamesField, secrets: secretsField } = backupFields;
  if (!isRestorableSnapshot(backupSnapshot)) {
    throw new Error(backup.invalidFormat);
  }
  const games = gameStarsOf(gamesField);
  const secrets = secretsOf(secretsField);
  restoreLocalSignals(games, secrets);
  await restoreSnapshot(backupSnapshot);
  return loadGamificationSnapshot();
}
