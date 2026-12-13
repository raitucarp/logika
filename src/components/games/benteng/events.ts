import * as THREE from "three";
import { filter, minBy } from "lodash-es";
import { match } from "ts-pattern";
import { burst, shake } from "../engine";
import type { GameEvent, IsoStage } from "../engine/types";
import { type Look, riseText } from "./look";
import { endOf } from "./path";
import { accepts, fill, parseNumber, starsFor, streamPreview, type LeakReason } from "./rules";
import type { SimEvent, SimState, Unit } from "./sim-types";
import type { TowersView } from "./towers-view";
import type { Labels, TowerSpec } from "./types";
import type { UnitsView } from "./units-view";

/** Turns simulation events into effects and teaching feedback. */

export interface EventDeps {
  stage: IsoStage;
  state: SimState;
  labels: Labels;
  emit: (event: GameEvent) => void;
  units: UnitsView;
  towers: TowersView;
  look: Look;
}

export const shownLabel = (u: Unit) => (u.kind === "stream" ? streamPreview(u.label, u.beads) : u.label);

export const reasonText = (reason: LeakReason, v: string, labels: Labels) => fill(labels[reason.key], { v, ...reason });

const shotColor = (spec: TowerSpec, deps: EventDeps) =>
  match(spec.kind)
    .with("number", () => deps.stage.palette.gold)
    .with("word", () => deps.stage.palette.soga)
    .with("stream", () => deps.stage.palette.water)
    .exhaustive();

export function createEventHandler(deps: EventDeps) {
  const { stage, state, labels, emit, units } = deps;
  const revealed = new Set<string>();
  const memory = { why: "" };
  const above = (u: Unit, lift = 0.5) => (units.where(u.id) ?? new THREE.Vector3()).add(new THREE.Vector3(0, lift, 0));
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });
  const rise = (at: THREE.Vector3, text: string, color: string) => riseText(stage, deps.look, at, text, color);

  /** "√9 = 3": name the smallest set on offer that already contains it. */
  const reveal = (u: Unit) => {
    const value = u.kind === "number" ? parseNumber(u.label).value : null;
    if (value === null || revealed.has(u.label)) return;
    revealed.add(u.label);
    const glyph = minBy(filter(state.spec.towers, (t) => accepts(t, u)), "cost")?.glyph ?? "";
    rise(above(u, 0.7), fill(labels.reveal, { shown: u.label, value }), stage.palette.nila);
    toast(fill(labels.toastReveal, { shown: u.label, value, glyph }), "info");
  };

  const finish = (won: boolean) => {
    const target = state.spec.starCoins;
    const note = fill(labels.winNote, { lives: state.lives, max: state.spec.lives, coins: state.coins, target });
    emit(
      won
        ? { type: "win", stars: starsFor(state.livesLost, state.coins, target), note }
        : { type: "lose", reason: fill(labels.loseReason, { why: memory.why }) }
    );
  };

  return (event: SimEvent) =>
    match(event)
      .with({ type: "wave" }, (e) => {
        const last = e.index === state.spec.waves.length;
        toast(e.toast ?? fill(last ? labels.toastLastWave : labels.toastWave, { i: e.index }), "info");
      })
      .with({ type: "spawn" }, () => undefined)
      .with({ type: "fire" }, (e) => {
        deps.towers.fire(e.tower, above(e.unit, 0), shotColor(e.tower.spec, deps));
        reveal(e.unit);
      })
      .with({ type: "kill" }, (e) => rise(above(e.unit), fill(labels.bounty, { n: e.bounty }), stage.palette.gold))
      .with({ type: "refuse" }, (e) => rise(above(e.unit, 0.95), fill(labels.refuse, { glyph: e.tower.spec.glyph }), stage.palette.soga))
      .with({ type: "hold" }, (e) => {
        burst(stage, above(e.unit, 0.2), stage.palette.water, 26);
        toast(fill(labels.toastHold, { glyph: e.tower.spec.glyph, v: shownLabel(e.unit) }), "good");
      })
      .with({ type: "leak" }, (e) => {
        const gate = endOf(state.path);
        shake(stage, 0.14, 0.35);
        rise(new THREE.Vector3(gate.x, 1.6, gate.z), labels.lifeLost, stage.palette.soga);
        memory.why = reasonText(e.reason, shownLabel(e.unit), labels);
        toast(memory.why, "bad");
      })
      .with({ type: "survive" }, () => toast(fill(labels.toastSurvive, { n: state.spec.survive ?? 0 }), "info"))
      .with({ type: "end" }, (e) => finish(e.won))
      .exhaustive();
}
