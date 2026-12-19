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
  readonly stage: IsoStage;
  readonly state: SimState;
  readonly labels: Labels;
  readonly emit: (event: GameEvent) => void;
  readonly units: UnitsView;
  readonly towers: TowersView;
  readonly look: Look;
}

export const shownLabel = ({ kind, label, beads }: Unit) => (kind === "stream" ? streamPreview(label, beads) : label);

export const reasonText = (reason: LeakReason, v: string, labels: Labels) => fill(labels[reason.key], { v, ...reason });

const shotColor = (spec: TowerSpec, { stage }: EventDeps) =>
  match(spec.kind)
    .with("number", () => stage.palette.gold)
    .with("word", () => stage.palette.soga)
    .with("stream", () => stage.palette.water)
    .exhaustive();

export function createEventHandler(deps: EventDeps) {
  const { stage, state, labels, emit, units, look } = deps;
  const revealed = new Set<string>();
  const memory = { why: "" };
  const above = ({ id }: Unit, lift = 0.5) => (units.where(id) ?? new THREE.Vector3()).add(new THREE.Vector3(0, lift, 0));
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });
  const rise = (at: THREE.Vector3, text: string, color: string) => riseText(stage, look, at, text, color);

  /** "√9 = 3": name the smallest set on offer that already contains it. */
  const reveal = (unit: Unit) => {
    const { kind, label } = unit;
    const value = kind === "number" ? parseNumber(label).value : null;
    if (value === null || revealed.has(label)) return;
    revealed.add(label);
    const glyph = minBy(filter(state.spec.towers, (tower) => accepts(tower, unit)), "cost")?.glyph ?? "";
    rise(above(unit, 0.7), fill(labels.reveal, { shown: label, value }), stage.palette.nila);
    toast(fill(labels.toastReveal, { shown: label, value, glyph }), "info");
  };

  const finish = (isWon: boolean) => {
    const target = state.spec.starCoins;
    const note = fill(labels.winNote, { lives: state.lives, max: state.spec.lives, coins: state.coins, target });
    emit(
      isWon
        ? { type: "win", stars: starsFor(state.livesLost, state.coins, target), note }
        : { type: "lose", reason: fill(labels.loseReason, { why: memory.why }) }
    );
  };

  return (event: SimEvent) =>
    match(event)
      .with({ type: "wave" }, (e) => {
        const isLast = e.index === state.spec.waves.length;
        toast(e.toast ?? fill(isLast ? labels.toastLastWave : labels.toastWave, { i: e.index }), "info");
      })
      .with({ type: "spawn" }, () => undefined)
      .with({ type: "fire" }, (e) => {
        const { unit } = e;
        deps.towers.fire(e.tower, above(unit, 0), shotColor(e.tower.spec, deps));
        reveal(unit);
      })
      .with({ type: "kill" }, ({ unit, bounty }) => rise(above(unit), fill(labels.bounty, { n: bounty }), stage.palette.gold))
      .with({ type: "refuse" }, ({ unit, tower }) => rise(above(unit, 0.95), fill(labels.refuse, { glyph: tower.spec.glyph }), stage.palette.soga))
      .with({ type: "hold" }, (e) => {
        const { unit } = e;
        burst(stage, above(unit, 0.2), stage.palette.water, 26);
        toast(fill(labels.toastHold, { glyph: e.tower.spec.glyph, v: shownLabel(unit) }), "good");
      })
      .with({ type: "leak" }, ({ reason, unit }) => {
        const gate = endOf(state.path);
        shake(stage, 0.14, 0.35);
        rise(new THREE.Vector3(gate.x, 1.6, gate.z), labels.lifeLost, stage.palette.soga);
        memory.why = reasonText(reason, shownLabel(unit), labels);
        toast(memory.why, "bad");
      })
      .with({ type: "survive" }, () => toast(fill(labels.toastSurvive, { n: state.spec.survive ?? 0 }), "info"))
      .with({ type: "end" }, ({ isWon }) => finish(isWon))
      .exhaustive();
}
