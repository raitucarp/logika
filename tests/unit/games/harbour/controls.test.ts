import { describe, expect, it } from "vitest";
import { begin, chosenCrate, pressKey, pressNothing } from "@/components/games/harbour/play/controls";
import { createState } from "@/components/games/harbour/play/harbour-state";
import { isHarbourSpecification } from "@/components/games/harbour/play/harbour-guards";
import game from "@/data/games/ekstensionalitas.json";
import { CALM, LABELS, eventsOfType, rulesOf, started, toastTexts } from "./play-fixture";

describe("keys", () => {
  const rules = rulesOf(CALM);
  const belt = started(rules, 3);

  it("choose crates from the front of the belt backwards and round again", () => {
    const first = pressKey(rules, belt, "ArrowRight");
    expect(first?.state.selected).toBe(0);
    const second = pressKey(rules, first?.state ?? belt, "ArrowDown");
    expect(second?.state.selected).toBe(1);
    const wrapped = pressKey(rules, first?.state ?? belt, "ArrowLeft");
    expect(wrapped?.state.selected).toBe(2);
  });

  it("send the chosen crate with a digit, and to the boat with 0 or K", () => {
    const chosen = pressKey(rules, belt, "ArrowRight")?.state ?? belt;
    expect(pressKey(rules, chosen, "1")?.state.resolved).toBe(1);
    const third = pressKey(rules, chosen, "ArrowLeft")?.state ?? belt;
    expect(pressKey(rules, third, "k")?.state.resolved).toBe(1);
    expect(pressKey(rules, third, "0")?.state.resolved).toBe(1);
  });

  it("let go with Escape and call the next crate with Space", () => {
    const chosen = pressKey(rules, belt, "ArrowRight")?.state ?? belt;
    expect(pressKey(rules, chosen, "Escape")?.state.selected).toBeNull();
    const fresh = createState(rules);
    expect(pressKey(rules, fresh, " ")?.state.crates).toHaveLength(1);
  });

  it("leave other keys to the page, and every key once the level is over", () => {
    expect(pressKey(rules, belt, "3")).toBeNull();
    expect(pressKey(rules, belt, "a")).toBeNull();
    expect(pressKey(rules, { ...belt, isOver: true }, "1")).toBeNull();
  });
});

describe("pointer and opening", () => {
  const rules = rulesOf(CALM);

  it("lets go of the crate when nothing in particular is clicked", () => {
    const belt = started(rules, 3);
    const chosen = pressKey(rules, belt, "ArrowRight")?.state ?? belt;
    expect(chosenCrate(chosen)?.id).toBe(0);
    expect(pressNothing(rules, chosen).state.selected).toBeNull();
  });

  it("opens with the chips and the level's tip", () => {
    const tipped = rulesOf({ ...CALM, hint: "Klik peti." });
    const { events } = begin(tipped, createState(tipped));
    expect(eventsOfType(events, "hud")).toHaveLength(1);
    expect(toastTexts(events)).toEqual(["Klik peti."]);
    expect(eventsOfType(events, "hud")[0].items[0]).toEqual({ label: LABELS.hudCrates, value: "0/3", icon: "crate" });
  });

  it("accepts every level of the game as harbour data", () => {
    const isLevelReadable = ({ specification }: (typeof game.levels)[number]) => isHarbourSpecification(specification);
    expect(game.levels.every(isLevelReadable)).toBe(true);
  });
});
