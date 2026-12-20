// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GAME_PROGRESS_PREFIX } from "@/components/games/game-progress";
import gamificationCopy from "@/data/copy/gamification.json";
import { saveConsent } from "@/lib/analytics/consent-store";
import { PUBLISHED_SECTIONS } from "@/lib/curriculum/graph";
import { DEFAULT_GAMIFICATION } from "@/store/atoms";
import type { BadgeDefinition } from "@/lib/gamification/badge-types";

const fakeDatabase = await vi.hoisted(async () => {
  const { createFakeDatabase } = await import("./fake-database");
  return createFakeDatabase();
});
vi.mock("@/lib/database", () => ({ database: fakeDatabase.db, LEARNER_PROFILE_ID: "profile" }));

const gamification = await import("@/lib/gamification");
const { formatPoints, loadGamificationSnapshot, recordChallengeSolved, recordFormatCompletion } = gamification;
const { REVIEW_DAY_POINTS, getTodayIsometric, recordReviewDay } = gamification;
const { exportProgressJson, importProgressJson, markSecret, readGameStarsBySlug, readSecrets } = gamification;

const [firstSetSection] = PUBLISHED_SECTIONS["sfr.set"];
const { id: sectionId, slug: sectionSlug } = firstSetSection;

const readId = ({ id }: BadgeDefinition) => id;

describe("recording progress", () => {
  beforeEach(() => {
    fakeDatabase.clear();
    localStorage.clear();
  });

  it("starts a fresh learner at zero", async () => {
    const snapshot = await loadGamificationSnapshot();
    expect(snapshot).toEqual({ ...DEFAULT_GAMIFICATION, hydrated: true });
  });

  it("pays a finished format once, stores it and logs it", async () => {
    const fresh = await loadGamificationSnapshot();
    const first = await recordFormatCompletion(fresh, sectionId, "landing");
    expect(first.newlyEarnedXp).toBeGreaterThanOrEqual(formatPoints(sectionId, "landing"));
    expect(first.snapshot.completedKeys).toEqual([`${sectionId}:landing`]);
    expect(first.snapshot.streakDays).toBe(1);
    expect(fakeDatabase.pageRows.get(`${sectionId}:landing`)?.xpAwarded).toBe(formatPoints(sectionId, "landing"));
    expect(fakeDatabase.metaRows.get("profile")?.totalXp).toBe(first.snapshot.totalXp);
    expect(fakeDatabase.activityRows[0].action).toContain(gamificationCopy.activity.completedPrefix);
    const again = await recordFormatCompletion(first.snapshot, sectionId, "landing");
    expect(again).toEqual({ snapshot: first.snapshot, newlyEarnedXp: 0, newBadges: [] });
  });

  it("unlocks the first-step badge with the first format", async () => {
    const fresh = await loadGamificationSnapshot();
    const { newBadges, snapshot } = await recordFormatCompletion(fresh, sectionId, "landing");
    expect(newBadges.length).toBeGreaterThan(0);
    expect(snapshot.unlockedBadges).toEqual(newBadges.map(readId));
  });

  it("counts a solved challenge once", async () => {
    const fresh = await loadGamificationSnapshot();
    const solved = await recordChallengeSolved(fresh, "tantangan-uji");
    expect(solved.snapshot.challengesSolved).toEqual(["tantangan-uji"]);
    const again = await recordChallengeSolved(solved.snapshot, "tantangan-uji");
    expect(again.newlyEarnedXp).toBe(0);
  });

  it("pays the day's Ulang Ingat once and counts it as a day of study", async () => {
    const fresh = await loadGamificationSnapshot();
    const reviewed = await recordReviewDay(fresh);
    expect(reviewed.snapshot.reviewDays).toEqual([getTodayIsometric()]);
    expect(reviewed.newlyEarnedXp).toBeGreaterThanOrEqual(REVIEW_DAY_POINTS);
    expect(reviewed.snapshot.streakDays).toBe(1);
    expect(fakeDatabase.metaRows.get("profile")?.reviewDays).toEqual([getTodayIsometric()]);
    const again = await recordReviewDay(reviewed.snapshot);
    expect(again.newlyEarnedXp).toBe(0);
  });

  it("counts game stars from local storage in the points", async () => {
    const before = await loadGamificationSnapshot();
    localStorage.setItem(`${GAME_PROGRESS_PREFIX}${sectionSlug}`, JSON.stringify({ satu: 3 }));
    const after = await loadGamificationSnapshot();
    expect(readGameStarsBySlug()).toEqual({ [sectionSlug]: { satu: 3 } });
    expect(after.totalXp).toBeGreaterThanOrEqual(before.totalXp);
  });
});

describe("without permission to keep progress", () => {
  beforeEach(() => {
    fakeDatabase.clear();
    localStorage.clear();
  });

  it("records nothing, and goes on recording once allowed", async () => {
    const fresh = await loadGamificationSnapshot();
    saveConsent("denied");
    const refused = await recordFormatCompletion(fresh, sectionId, "landing");
    const refusedChallenge = await recordChallengeSolved(fresh, "tantangan-uji");
    markSecret("himpunan-kosong");
    expect(refused).toEqual({ snapshot: fresh, newlyEarnedXp: 0, newBadges: [] });
    expect(refusedChallenge.snapshot).toBe(fresh);
    expect(readSecrets()).toEqual([]);
    expect(fakeDatabase.pageRows.size).toBe(0);
    saveConsent("granted");
    const allowed = await recordFormatCompletion(fresh, sectionId, "landing");
    expect(allowed.newlyEarnedXp).toBeGreaterThan(0);
  });
});

describe("backups", () => {
  beforeEach(() => {
    fakeDatabase.clear();
    localStorage.clear();
  });

  it("round-trips progress, game stars and secrets", async () => {
    const fresh = await loadGamificationSnapshot();
    const { snapshot } = await recordFormatCompletion(fresh, sectionId, "faq");
    markSecret("pintu-rahasia");
    const backupJson = await exportProgressJson();
    fakeDatabase.clear();
    localStorage.clear();
    const restored = await importProgressJson(backupJson);
    expect(restored.completedKeys).toEqual(snapshot.completedKeys);
    expect(restored.totalXp).toBe(snapshot.totalXp);
    expect(readSecrets()).toEqual(["pintu-rahasia"]);
  });

  it("rejects a file without a snapshot", async () => {
    const { invalidFormat } = gamificationCopy.backup;
    await expect(importProgressJson("{}")).rejects.toThrow(invalidFormat);
    await expect(importProgressJson(JSON.stringify({ data: { totalXp: "1" } }))).rejects.toThrow(invalidFormat);
  });

  it("fills missing fields and drops malformed keys and stars", async () => {
    const completedKeys = [`${sectionId}:faq`, "tanpa-format"];
    const games = { [sectionSlug]: { satu: 2, dua: "x" } };
    const backupJson = JSON.stringify({ data: { totalXp: 5, completedKeys }, games, secrets: ["a", 7] });
    const restored = await importProgressJson(backupJson);
    expect(restored.completedKeys).toEqual([`${sectionId}:faq`]);
    expect(restored.streakFreezeAvailable).toBe(1);
    expect(readGameStarsBySlug()).toEqual({ [sectionSlug]: { satu: 2 } });
    expect(readSecrets()).toEqual(["a"]);
  });
});
