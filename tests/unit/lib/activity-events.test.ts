// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { map, uniq } from "lodash-es";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useGameReport } from "@/components/games/use-game-report";
import { FORMAT_SEQUENCE, getLiveSections } from "@/data/catalog";
import { familyOfPath } from "@/lib/analytics/activity-family";
import { trackActivity } from "@/lib/analytics/activity";
import { describeChange, describePress } from "@/lib/analytics/controls";
import { BADGE_DEFINITIONS } from "@/lib/gamification";
import { eventsBetween } from "@/lib/gamification/progress-events";
import { DEFAULT_GAMIFICATION } from "@/store/atoms";

vi.mock("@/lib/analytics/activity", () => ({ trackActivity: vi.fn() }));
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const [{ id: sectionId, slug: topic, partSlug: part, chapterSlug: chapter }] = getLiveSections();
const namesOf = (events: ReturnType<typeof eventsBetween>) => map(events, "name");

const lessonFamilyFor = (formatSlug: string) => familyOfPath(`/${part}/${chapter}/${topic}/${formatSlug}/`);

describe("event families", () => {
  it("gives every lesson form its own prefix and category", () => {
    const families = map(map(FORMAT_SEQUENCE, "slug"), lessonFamilyFor);
    expect(uniq(map(families, "prefix"))).toHaveLength(FORMAT_SEQUENCE.length);
    expect(uniq(map(families, "category"))).toHaveLength(FORMAT_SEQUENCE.length);
  });

  it("reads the place of a lesson from its address", () => {
    const { prefix, category, place } = familyOfPath(`/${part}/${chapter}/${topic}/cerpen/`);
    expect({ prefix, category, place }).toEqual({
      prefix: "story",
      category: "belajar_cerpen",
      place: { part, chapter, topic, format: "cerpen" },
    });
    expect(familyOfPath("/").prefix).toBe("home");
    expect(familyOfPath("/kamus/").prefix).toBe("glossary");
    expect(familyOfPath(`/${part}/`).prefix).toBe("part");
    expect(familyOfPath(`/${part}/${chapter}/${topic}/`).prefix).toBe("topic");
  });
});

describe("events from progress", () => {
  const before = { ...DEFAULT_GAMIFICATION, hydrated: true };

  it("reports a finished lesson, its points, its badge, the new rank and the streak", () => {
    const [{ id: badgeId }] = BADGE_DEFINITIONS;
    const completedKeys = [`${sectionId}:cerpen`];
    const after = { ...before, completedKeys, totalXp: 5_000, unlockedBadges: [badgeId], streakDays: 1 };
    const events = eventsBetween(before, after);
    expect(namesOf(events)).toEqual([
      "story_complete",
      "lesson_points_earned",
      "badge_unlocked",
      "rank_reached",
      "streak_extended",
    ]);
    expect(events[0].params).toEqual({ event_category: "belajar_cerpen", part, chapter, topic, format: "cerpen" });
    expect(events[1].params).toMatchObject({ points: 5_000, total_points: 5_000 });
  });

  it("names where points came from", () => {
    expect(namesOf(eventsBetween(before, { ...before, totalXp: 10 }))).toEqual(["star_points_earned"]);
    const solved = { ...before, totalXp: 10, challengesSolved: ["uji"] };
    expect(namesOf(eventsBetween(before, solved))).toEqual(["lab_challenge_solved", "challenge_points_earned"]);
    expect(eventsBetween(before, before)).toEqual([]);
  });
});

describe("what is said about a control", () => {
  it("names the button, its panel and where a link leads", () => {
    document.body.innerHTML = `<section><h2>Uji  Anggota</h2><button>Acak</button><a href="/kamus/">Kamus</a></section>`;
    const press = describePress(document.querySelector("button")!);
    expect(press).toEqual({ control: "Acak", control_type: "button", panel: "Uji Anggota" });
    expect(describePress(document.querySelector("a")!).destination).toContain("/kamus/");
  });

  it("never reads what is typed, but does read a slider", () => {
    document.body.innerHTML = `<input type="text" aria-label="Cari" value="rahasia"><input type="range" aria-label="n" max="9" value="7">`;
    const [textField, slider] = document.querySelectorAll("input");
    expect(describeChange(textField)).toEqual({ control: "Cari", control_type: "text", setting: "" });
    expect(describeChange(slider)).toEqual({ control: "n", control_type: "range", setting: "7" });
  });
});

describe("game reports", () => {
  type GameReport = ReturnType<typeof useGameReport>;
  const held: { report?: GameReport } = {};
  const LevelProbe = () => {
    held.report = useGameReport({ id: "satu", name: "Dermaga" }, 0);
    return null;
  };

  beforeEach(() => vi.mocked(trackActivity).mockClear());

  it("reports the score with the stars when a level is won", () => {
    const renderProbe = () => createRoot(document.createElement("div")).render(createElement(LevelProbe));
    act(renderProbe);
    held.report?.reportStart();
    held.report?.reportGameEvent({ type: "hud", items: [{ label: "Langkah", value: "5" }] });
    held.report?.reportGameEvent({ type: "toast", text: "Tepat", tone: "good" });
    held.report?.reportGameEvent({ type: "win", stars: 3 });
    const calls = vi.mocked(trackActivity).mock.calls;
    expect(map(calls, 0)).toEqual(["level_start", "move_right", "level_win"]);
    expect(calls[2][1]).toMatchObject({
      level_id: "satu",
      level_number: 1,
      attempt: 1,
      stars: 3,
      scoreboard: "Langkah 5",
    });
  });
});
