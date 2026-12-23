import { describe, expect, it } from "vitest";
import { fill } from "@/components/games/dermaga/rules";
import { pressBoat, pressCrate, pressWarehouse } from "@/components/games/harbour/play/controls";
import { TIMING } from "@/components/games/harbour/play/harbour-types";
import type { HarbourRules, HarbourState } from "@/components/games/harbour/play/harbour-types";
import { CALM, LABELS, TWINS, eventsOfType, rulesOf, run, started, toastTexts } from "./play-fixture";

/** Chooses the crate with this id, then clicks the warehouse with this index. */
const sendTo = (rules: HarbourRules, state: HarbourState, id: number, index: number) =>
  pressWarehouse(rules, pressCrate(rules, state, id).state, index);

const sendBack = (rules: HarbourRules, state: HarbourState, id: number) =>
  pressBoat(rules, pressCrate(rules, state, id).state);

describe("delivering a crate", () => {
  const rules = rulesOf(CALM);
  const belt = started(rules, 3);

  it("takes a crate into the warehouse with the same set, whatever the order", () => {
    const { state, events } = sendTo(rules, belt, 0, 0);
    expect(state.resolved).toBe(1);
    expect(state.crates).toHaveLength(2);
    expect(state.selected).toBeNull();
    expect(state.departures[0]).toMatchObject({ kind: "warehouse", index: 0 });
    expect(toastTexts(events)[0]).toContain("Urutan");
  });

  it("costs a life for a warehouse with another set, and the crate bounces back onto the belt", () => {
    const { state, events } = sendTo(rules, belt, 0, 1);
    expect(state.lives).toBe(CALM.lives - 1);
    expect(state.mistakes).toBe(1);
    expect(state.crates).toHaveLength(3);
    expect(state.crates[0].busyUntil).toBeCloseTo(belt.now + TIMING.bump);
    expect(toastTexts(events)).toEqual([fill(LABELS.wrongExtra, { item: "cengkih", sign: "{lada}" })]);
  });

  it("takes a crate back aboard when no warehouse holds its set", () => {
    const { state, events } = sendBack(rules, belt, 2);
    expect(state.resolved).toBe(1);
    expect(state.departures[0]).toMatchObject({ kind: "boat" });
    expect(toastTexts(events)).toEqual([fill(LABELS.okReturn, { crate: "{kunyit}" })]);
  });

  it("refuses to take back a crate that has a warehouse", () => {
    const { state, events } = sendBack(rules, belt, 1);
    expect(state.lives).toBe(CALM.lives - 1);
    expect(toastTexts(events)).toEqual([fill(LABELS.badReturn, { crate: "{lada, lada}", n: 2, sign: "{lada}" })]);
  });

  it("asks for a crate first when a warehouse is clicked with none chosen", () => {
    expect(toastTexts(pressWarehouse(rules, belt, 0).events)).toEqual([LABELS.pickCrateFirst]);
  });

  it("ends the level when the last life is lost", () => {
    const once = sendTo(rules, belt, 0, 1).state;
    const twice = run(rules, once, TIMING.bump + 0.1).state;
    const { state, events } = sendTo(rules, twice, 0, 1);
    expect(state.isOver).toBe(true);
    expect(eventsOfType(events, "lose")).toEqual([{ type: "lose", reason: LABELS.loseLives }]);
  });

  it("wins a little after the last crate lands, with stars for mistakes and time", () => {
    const first = sendTo(rules, belt, 0, 0).state;
    const second = sendTo(rules, first, 1, 1).state;
    const last = sendBack(rules, second, 2).state;
    expect(last.isOver).toBe(false);
    const landed = run(rules, last, TIMING.flight + 0.1);
    expect(landed.state.isOver).toBe(true);
    expect(eventsOfType(landed.events, "win")).toHaveLength(0);
    const shown = run(rules, landed.state, TIMING.winDelay);
    expect(eventsOfType(shown.events, "win")).toEqual([{ type: "win", stars: 3, note: expect.any(String) }]);
  });
});

describe("joining warehouses", () => {
  const rules = rulesOf(TWINS);
  const belt = started(rules);

  it("blocks a delivery while two warehouses still hold the same set", () => {
    const { state, events } = sendTo(rules, belt, 0, 0);
    expect(state.resolved).toBe(0);
    expect(eventsOfType(events, "toast")).toEqual([
      { type: "toast", text: fill(LABELS.blockedTwin, { a: 1, b: 3 }), tone: "info" },
    ]);
  });

  it("joins two signs that name one set, and the joined warehouse sends its crates on", () => {
    const picked = pressWarehouse(rules, belt, 0).state;
    expect(picked.picked).toBe(0);
    const { state } = pressWarehouse(rules, picked, 2);
    expect(state.hosts).toEqual([0, 1, 0]);
    expect(state.signLines).toEqual([[0, 2], [1], []]);
    const delivered = sendTo(rules, state, 0, 2).state;
    expect(delivered.departures[0]).toMatchObject({ kind: "warehouse", index: 0 });
    const ended = run(rules, delivered, TIMING.flight + TIMING.winDelay + 0.1);
    expect(eventsOfType(ended.events, "win")).toHaveLength(1);
  });

  it("refuses to join two different sets", () => {
    const picked = pressWarehouse(rules, belt, 0).state;
    const { state } = pressWarehouse(rules, picked, 1);
    expect(state.hosts).toEqual([0, 1, 2]);
    expect(state.lives).toBe(TWINS.lives - 1);
  });

  it("lets go of the first pick when it is clicked again", () => {
    const picked = pressWarehouse(rules, belt, 0).state;
    expect(pressWarehouse(rules, picked, 0).state.picked).toBeNull();
  });
});
