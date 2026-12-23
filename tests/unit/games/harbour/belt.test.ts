import { describe, expect, it } from "vitest";
import { constant, map, max, times } from "lodash-es";
import { callNext } from "@/components/games/harbour/play/belt";
import { createState } from "@/components/games/harbour/play/harbour-state";
import { LANE, QUEUE, TIMING } from "@/components/games/harbour/play/harbour-types";
import type { Specification } from "@/components/games/dermaga/types";
import { CALM, LABELS, MOVING, eventsOfType, rulesOf, run, toastTexts } from "./play-fixture";

const MANY: Specification = { ...CALM, crates: times(6, constant(["lada"])) };

describe("calm queue", () => {
  it("brings the first crate after a short pause, then one more every pause", () => {
    const rules = rulesOf(CALM);
    expect(run(rules, createState(rules), 0.4).state.crates).toHaveLength(0);
    expect(run(rules, createState(rules), 0.6).state.crates).toHaveLength(1);
    expect(run(rules, createState(rules), 2).state.crates).toHaveLength(3);
  });

  it("holds at most four crates and lines them up in slots from the front", () => {
    const rules = rulesOf(MANY);
    const { state } = run(rules, createState(rules), 8);
    expect(state.crates).toHaveLength(QUEUE.capacity);
    expect(state.spawned).toBe(QUEUE.capacity);
    const slotOf = (slot: number) => QUEUE.front - slot * QUEUE.gap;
    const distanceFromSlot = (x: number, slot: number) => Math.abs(x - slotOf(slot));
    expect(max(map(map(state.crates, "x"), distanceFromSlot))).toBeLessThan(0.05);
  });

  it("never drops a crate in the sea", () => {
    const rules = rulesOf(CALM);
    const { state } = run(rules, createState(rules), 30);
    expect(state.lives).toBe(CALM.lives);
    expect(state.resolved).toBe(0);
  });
});

describe("moving belt", () => {
  it("unloads at once, lets the crate hop on, then carries it at the belt's speed", () => {
    const rules = rulesOf(MOVING);
    const hopping = run(rules, createState(rules), 0.3).state;
    expect(hopping.crates).toHaveLength(1);
    expect(hopping.crates[0].x).toBeCloseTo(LANE.start);
    const riding = run(rules, createState(rules), TIMING.hop + 2).state;
    expect(riding.crates[0].x).toBeCloseTo(LANE.start + 2, 1);
  });

  it("waits for room at the start of the belt before the next crate", () => {
    const rules = rulesOf({ ...MOVING, every: 0.5 });
    expect(run(rules, createState(rules), 1.9).state.crates).toHaveLength(1);
    expect(run(rules, createState(rules), 2.2).state.crates).toHaveLength(2);
  });

  it("loses a crate and a life when it runs off the end", () => {
    const rules = rulesOf({ ...MOVING, crates: [["lada"]] });
    const crossing = TIMING.hop + (LANE.end - LANE.start) / MOVING.belt;
    const { state, events } = run(rules, createState(rules), crossing + 0.2);
    expect(state.crates).toHaveLength(0);
    expect(state.resolved).toBe(1);
    expect(state.lives).toBe(MOVING.lives - 1);
    expect(toastTexts(events)).toContain(LABELS.lost);
    expect(state.departures[0]).toMatchObject({ kind: "sea" });
  });

  it("ends the level once the last crate is lost, never before it lands", () => {
    const rules = rulesOf({ ...MOVING, crates: [["lada"]], lives: 1 });
    const { state, events } = run(rules, createState(rules), 13);
    expect(state.isOver).toBe(true);
    expect(eventsOfType(events, "lose")).toHaveLength(1);
    expect(eventsOfType(events, "win")).toHaveLength(0);
  });
});

describe("calling the next crate", () => {
  it("unloads one at once when there is room", () => {
    const rules = rulesOf(CALM);
    expect(callNext(rules, createState(rules)).state.crates).toHaveLength(1);
  });

  it("says so when the boat is empty", () => {
    const rules = rulesOf({ ...CALM, crates: [] });
    expect(toastTexts(callNext(rules, createState(rules)).events)).toEqual([LABELS.callEmpty]);
  });

  it("ticks the time chip once a second", () => {
    const rules = rulesOf(CALM);
    const { events } = run(rules, createState(rules), 3.01);
    expect(eventsOfType(events, "hud")).toHaveLength(3);
  });
});
