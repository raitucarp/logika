import * as THREE from "three";
import { burst, EASE, floatText, shake } from "../engine";
import type { GameEvent, IsometricStage, Tweener } from "../engine";
import { catchText, fill, fishName, pairText, readoutText, sizeFormula, TEX } from "./notation";
import { clueText } from "./notation-clue";
import { cellKey, readout, starsFor, swappedSchool, type Cell, type School } from "./rules";
import { hudItems, totalSchools, type SessionState } from "./state";
import { leapIntoBoat } from "./fish";
import type { createMarks } from "./marks";
import type { Layout } from "./layout";
import type { ClueSpecification, Labels, Specification } from "./types";
import type { ToastTone } from "../engine/types";

/** What a net brings up — a catch, an empty net with its ripple reading, a torn net — and how a level ends. */

export interface OutcomeDependencies {
  readonly stage: IsometricStage;
  readonly tween: Tweener;
  readonly specification: Specification;
  readonly labels: Labels;
  readonly layout: Layout;
  readonly state: SessionState;
  readonly marks: ReturnType<typeof createMarks>;
  readonly boat: THREE.Object3D;
  readonly markDone: (school: number) => void;
  readonly emit: (gameEvent: GameEvent) => void;
}

export function createOutcomes(outcomeDependencies: OutcomeDependencies) {
  const { stage, tween, specification, labels, layout, state, marks, emit, markDone, boat } = outcomeDependencies;
  const { palette } = stage;
  const toast = (text: string, tone: ToastTone) => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(specification, state, labels) });
  const tex = (cell: Cell) => pairText(TEX, specification, cell);
  const pop = ({ scale }: THREE.Object3D) => void tween.to(scale, { x: 1, y: 1, z: 1 }, 0.35, EASE.outBack);

  const lose = (reason: string) => {
    if (state.isDone) return;
    state.isDone = true;
    emit({ type: "lose", reason });
  };

  /** Catch one school; returns the toast text. Spills (and loses) if the hold is too small. */
  const catchSchool = ({ id, clue, fish, cell }: School, delay = 0) => {
    const isNotId = (candidateSchool: School) => candidateSchool.id !== id;
    state.remaining = state.remaining.filter(isNotId);
    state.caught += 1;
    const text = catchText(specification, clue, fishName(fish, labels), cell, labels);
    state.why.set(cellKey(cell), text);
    pop(marks.put(cell, "caught"));
    markDone(id);
    void leapIntoBoat(stage, tween, fish, layout.cellPosition(cell), boat, delay);
    if (specification.hold && state.caught > state.hold) {
      lose(
        fill(labels.loseHold, {
          need: totalSchools(specification),
          hold: state.hold,
          formula: sizeFormula(specification),
        })
      );
    }
    return text;
  };

  const miss = (cell: Cell) => {
    const reading = readoutText(readout(cell, state.remaining), labels);
    const swapped = swappedSchool(specification, cell, state.remaining);
    state.why.set(cellKey(cell), fill(labels.missWhy, { pair: tex(cell), readout: reading }));
    pop(marks.put(cell, "miss", reading));
    floatText(stage, layout.cellPosition(cell).setY(layout.cellPosition(cell).y + 0.6), reading, palette.ink);
    toast(
      swapped
        ? fill(labels.missSwap, { cast: tex(cell), target: tex(swapped.cell) })
        : fill(labels.miss, { pair: tex(cell), readout: reading }),
      swapped ? "bad" : "info"
    );
  };

  /** A reef tears the net: one more net is lost, and the clue explains why. */
  const tear = (cell: Cell, reef: ClueSpecification) => {
    const lost = state.nets > 0 ? 1 : 0;
    Object.assign(state, { tears: state.tears + 1, nets: state.nets - lost, used: state.used + lost });
    const swapped = swappedSchool(specification, cell, state.remaining);
    const clue = clueText(TEX, specification, reef);
    state.why.set(cellKey(cell), fill(labels.tearWhy, { cast: tex(cell), clue }));
    pop(marks.put(cell, "reef"));
    shake(stage, 0.12, 0.3);
    floatText(stage, layout.cellPosition(cell).setY(layout.cellPosition(cell).y + 0.6), labels.reefMark, palette.soga);
    toast(
      swapped
        ? fill(labels.tearSwap, { cast: tex(cell), target: tex(swapped.cell) })
        : fill(labels.tear, { cast: tex(cell), clue }),
      "bad"
    );
  };

  /** After every cast: win when every school is caught, lose when no nets are left. */
  const settle = async () => {
    if (state.isDone) return;
    hud();
    if (state.remaining.length === 0) {
      state.isDone = true;
      const total = totalSchools(specification);
      const extra = specification.hold ? state.hold - total : 0;
      const stars = starsFor(
        { used: state.used, tears: state.tears, isHoldExact: extra === 0 },
        specification.targetNets
      );
      const note = [
        fill(labels.winNote, { used: state.used, tears: state.tears }),
        extra > 0 ? fill(labels.winHoldOver, { extra }) : "",
      ];
      burst(stage, boat.position.clone().setY(0.6), palette.gold, 30);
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
