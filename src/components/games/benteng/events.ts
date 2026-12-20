import * as THREE from "three";
import { constant, filter, minBy } from "lodash-es";
import { match } from "ts-pattern";
import { burst, shake } from "../engine";
import type { GameEvent, IsometricStage, ToastTone } from "../engine/types";
import { type Look, riseText } from "./look";
import { endOf } from "./path";
import { accepts, fill, starsFor } from "./rules";
import { parseNumber } from "./number-information";
import { streamPreview } from "./unit-letters";
import { type LeakReason } from "./rules-types";
import type { SimulationEvent, SimulationState, Unit } from "./simulation-types";
import type { TowersView } from "./towers-view";
import type { Labels, TowerSpecification } from "./types";
import type { UnitsView } from "./units-view";
import type {
  FireEvent,
  HoldEvent,
  WaveEvent,
  WhenEndInput,
  WhenKillInput,
  WhenLeakInput,
  WhenRefuseInput,
} from "./events-types";

/** Turns simulation events into effects and teaching feedback. */

export interface EventDependencies {
  readonly stage: IsometricStage;
  readonly state: SimulationState;
  readonly labels: Labels;
  readonly emit: (event: GameEvent) => void;
  readonly units: UnitsView;
  readonly towers: TowersView;
  readonly look: Look;
}

export const shownLabel = ({ kind, label, beads }: Unit) => (kind === "stream" ? streamPreview(label, beads) : label);

export const reasonText = (reason: LeakReason, shownText: string, labels: Labels) =>
  fill(labels[reason.key], { v: shownText, ...reason });

const shotColor = (specification: TowerSpecification, { stage }: EventDependencies) =>
  match(specification.kind)
    .with("number", constant(stage.palette.gold))
    .with("word", constant(stage.palette.soga))
    .with("stream", constant(stage.palette.water))
    .exhaustive();

export function createEventHandler(dependencies: EventDependencies) {
  const { stage, state, labels, emit, units, look } = dependencies;
  const revealed = new Set<string>();
  const memory = { why: "" };
  const above = ({ id }: Unit, lift = 0.5) =>
    (units.where(id) ?? new THREE.Vector3()).add(new THREE.Vector3(0, lift, 0));
  const toast = (text: string, tone: ToastTone) => emit({ type: "toast", text, tone });
  const rise = (at: THREE.Vector3, text: string, color: string) => riseText(stage, look, at, text, color);

  /** "√9 = 3": name the smallest set on offer that already contains it. */
  const reveal = (unit: Unit) => {
    const { kind, label } = unit;
    const value = kind === "number" ? parseNumber(label).value : null;
    if (value === null || revealed.has(label)) return;
    revealed.add(label);
    const canTowerAccept = (tower: TowerSpecification) => accepts(tower, unit);
    const glyph = minBy(filter(state.specification.towers, canTowerAccept), "cost")?.glyph ?? "";
    rise(above(unit, 0.7), fill(labels.reveal, { shown: label, value }), stage.palette.nila);
    toast(fill(labels.toastReveal, { shown: label, value, glyph }), "info");
  };

  const finish = (isWon: boolean) => {
    const target = state.specification.starCoins;
    const note = fill(labels.winNote, {
      lives: state.lives,
      max: state.specification.lives,
      coins: state.coins,
      target,
    });
    emit(
      isWon
        ? { type: "win", stars: starsFor(state.livesLost, state.coins, target), note }
        : { type: "lose", reason: fill(labels.loseReason, { why: memory.why }) }
    );
  };

  return (event: SimulationEvent) => {
    const whenWave = (waveEvent: WaveEvent) => {
      const isLast = waveEvent.index === state.specification.waves.length;
      toast(waveEvent.toast ?? fill(isLast ? labels.toastLastWave : labels.toastWave, { i: waveEvent.index }), "info");
    };
    const whenFire = (fireEvent: FireEvent) => {
      const { unit } = fireEvent;
      dependencies.towers.fire(fireEvent.tower, above(unit, 0), shotColor(fireEvent.tower.specification, dependencies));
      reveal(unit);
    };
    const whenKill = ({ unit, bounty }: WhenKillInput) =>
      rise(above(unit), fill(labels.bounty, { n: bounty }), stage.palette.gold);
    const whenRefuse = ({ unit, tower }: WhenRefuseInput) =>
      rise(above(unit, 0.95), fill(labels.refuse, { glyph: tower.specification.glyph }), stage.palette.soga);
    const whenHold = (holdEvent: HoldEvent) => {
      const { unit } = holdEvent;
      burst(stage, above(unit, 0.2), stage.palette.water, 26);
      toast(fill(labels.toastHold, { glyph: holdEvent.tower.specification.glyph, v: shownLabel(unit) }), "good");
    };
    const whenLeak = ({ reason, unit }: WhenLeakInput) => {
      const gate = endOf(state.path);
      shake(stage, 0.14, 0.35);
      rise(new THREE.Vector3(gate.x, 1.6, gate.z), labels.lifeLost, stage.palette.soga);
      memory.why = reasonText(reason, shownLabel(unit), labels);
      toast(memory.why, "bad");
    };
    const whenSurvive = () => toast(fill(labels.toastSurvive, { n: state.specification.survive ?? 0 }), "info");
    const whenEnd = ({ isWon }: WhenEndInput) => finish(isWon);
    return match(event)
      .with({ type: "wave" }, whenWave)
      .with({ type: "spawn" }, constant(undefined))
      .with({ type: "fire" }, whenFire)
      .with({ type: "kill" }, whenKill)
      .with({ type: "refuse" }, whenRefuse)
      .with({ type: "hold" }, whenHold)
      .with({ type: "leak" }, whenLeak)
      .with({ type: "survive" }, whenSurvive)
      .with({ type: "end" }, whenEnd)
      .exhaustive();
  };
}
