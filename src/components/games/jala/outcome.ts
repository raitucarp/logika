import * as THREE from "three";
import { burst, EASE, floatText, shake } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { catchText, clueText, fill, fishName, pairText, readoutText, sizeFormula, TEX } from "./notation";
import { cellKey, readout, starsFor, swappedSchool, type Cell, type School } from "./rules";
import { hudItems, totalSchools, type SessionState } from "./state";
import { leapIntoBoat } from "./fish";
import type { createMarks } from "./marks";
import type { Layout } from "./layout";
import type { ClueSpec, Labels, Spec } from "./types";

/** What a net brings up — a catch, an empty net with its ripple reading, a torn net — and how a level ends. */

export interface OutcomeDeps {
  stage: IsoStage;
  tween: Tweener;
  spec: Spec;
  labels: Labels;
  layout: Layout;
  state: SessionState;
  marks: ReturnType<typeof createMarks>;
  boat: THREE.Object3D;
  markDone: (school: number) => void;
  emit: (e: GameEvent) => void;
}

export function createOutcomes(d: OutcomeDeps) {
  const { stage, tween, spec, labels, layout, state, marks, emit } = d;
  const { palette } = stage;
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(spec, state, labels) });
  const tex = (c: Cell) => pairText(TEX, spec, c);
  const pop = (obj: THREE.Object3D) => void tween.to(obj.scale, { x: 1, y: 1, z: 1 }, 0.35, EASE.outBack);

  const lose = (reason: string) => {
    if (state.done) return;
    state.done = true;
    emit({ type: "lose", reason });
  };

  /** Catch one school; returns the toast text. Spills (and loses) if the hold is too small. */
  const catchSchool = (s: School, delay = 0) => {
    state.remaining = state.remaining.filter((r) => r.id !== s.id);
    state.caught += 1;
    const text = catchText(spec, s.clue, fishName(s.fish, labels), s.cell, labels);
    state.why.set(cellKey(s.cell), text);
    pop(marks.put(s.cell, "caught"));
    d.markDone(s.id);
    void leapIntoBoat(stage, tween, s.fish, layout.cellPos(s.cell), d.boat, delay);
    if (spec.hold && state.caught > state.hold) {
      lose(fill(labels.loseHold, { need: totalSchools(spec), hold: state.hold, formula: sizeFormula(spec) }));
    }
    return text;
  };

  const miss = (c: Cell) => {
    const reading = readoutText(readout(c, state.remaining), labels);
    const swapped = swappedSchool(spec, c, state.remaining);
    state.why.set(cellKey(c), fill(labels.missWhy, { pair: tex(c), readout: reading }));
    pop(marks.put(c, "miss", reading));
    floatText(stage, layout.cellPos(c).setY(layout.cellPos(c).y + 0.6), reading, palette.ink);
    toast(
      swapped ? fill(labels.missSwap, { cast: tex(c), target: tex(swapped.cell) }) : fill(labels.miss, { pair: tex(c), readout: reading }),
      swapped ? "bad" : "info"
    );
  };

  /** A reef tears the net: one more net is lost, and the clue explains why. */
  const tear = (c: Cell, reef: ClueSpec) => {
    const lost = state.nets > 0 ? 1 : 0;
    Object.assign(state, { tears: state.tears + 1, nets: state.nets - lost, used: state.used + lost });
    const swapped = swappedSchool(spec, c, state.remaining);
    const clue = clueText(TEX, spec, reef);
    state.why.set(cellKey(c), fill(labels.tearWhy, { cast: tex(c), clue }));
    pop(marks.put(c, "reef"));
    shake(stage, 0.12, 0.3);
    floatText(stage, layout.cellPos(c).setY(layout.cellPos(c).y + 0.6), labels.reefMark, palette.soga);
    toast(swapped ? fill(labels.tearSwap, { cast: tex(c), target: tex(swapped.cell) }) : fill(labels.tear, { cast: tex(c), clue }), "bad");
  };

  /** After every cast: win when every school is caught, lose when no nets are left. */
  const settle = async () => {
    if (state.done) return;
    hud();
    if (state.remaining.length === 0) {
      state.done = true;
      const total = totalSchools(spec);
      const extra = spec.hold ? state.hold - total : 0;
      const stars = starsFor({ used: state.used, tears: state.tears, holdExact: extra === 0 }, spec.par);
      const note = [fill(labels.winNote, { used: state.used, tears: state.tears }), extra > 0 ? fill(labels.winHoldOver, { extra }) : ""];
      burst(stage, d.boat.position.clone().setY(0.6), palette.gold, 30);
      await tween.wait(1.1);
      emit({ type: "win", stars, note: note.join(" ").trim() });
      return;
    }
    if (state.nets <= 0 && state.sweeps <= 0) {
      await tween.wait(0.9);
      lose(fill(labels.loseNets, { left: state.remaining.length }));
    }
  };

  return { catchSchool, miss, tear, settle, lose, toast, hud };
}

export type Outcomes = ReturnType<typeof createOutcomes>;
