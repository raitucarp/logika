import type * as THREE from "three";
import { filter, includes, map } from "lodash-es";
import { cellsOf } from "./clue-cells";
import type { Flow } from "./flow";
import { mismatches, onOwn } from "./rules";
import type { SessionState } from "./state";
import { abarFact, clueSay, fill, ownFact } from "./text";
import type { CobaStep, Labels, Specification, TebakStep } from "./types";
import type { Cell } from "./clue-cells";
import type { LightPlaque } from "./card-games";

export interface ClueCardsContext {
  toast: Flow["toast"];
  labels: Labels;
  tags: Specification["tags"];
  state: SessionState;
  good: Flow["good"];
  at: (plaqueIndex: number) => THREE.Vector3;
  lit: LightPlaque;
  tagAt: (x: number) => string;
  reveal: Flow["reveal"];
  finish: Flow["finish"];
}

export const createClueCards = ({
  toast,
  labels,
  tags,
  state,
  good,
  at,
  lit,
  tagAt,
  reveal,
  finish,
}: ClueCardsContext) => {
  const clue = ({ clues }: TebakStep, index: number, plaqueIndex: number) => {
    const clue = (clues ?? [])[index];
    if (!clue) return;
    toast(clueSay(labels, tags, state.truth, clue), "info");
    if (!clue.sealed || includes(state.opened, index)) return;
    state.opened = [...state.opened, index];
    const cells = cellsOf(clue, state.truth);
    const revealClueRow = (row: (boolean | null)[], x: number) => {
      const revealClueCell = (isKnown: boolean | null, y: number) => {
        const isClueCell = ([first, second]: Cell) => first === x && second === y;
        return cells.some(isClueCell) ? !!state.truth[x]?.[y] : isKnown;
      };
      return map(row, revealClueCell);
    };
    state.known = map(state.known, revealClueRow);
    good(at(plaqueIndex), labels.sealOpened, lit(plaqueIndex, "good"));
  };

  const mustahil = (cobaStep: CobaStep, plaqueIndex: number) => {
    const isNotX = (y: number) => y !== cobaStep.x;
    const others = filter(mismatches(state.truth, cobaStep.x), isNotX);
    if (others.length > 0)
      return toast(fill(labels.cobaEarly, { h: tagAt(cobaStep.x), list: map(others, tagAt).join(", ") }), "info");
    const isOn = onOwn(state.truth, cobaStep.x);
    const text = fill(labels.cobaDone, {
      h: tagAt(cobaStep.x),
      fact: ownFact(labels, tagAt(cobaStep.x), isOn),
      abar: abarFact(labels, tagAt(cobaStep.x), !isOn),
    });
    reveal();
    finish(text, at(plaqueIndex), lit(plaqueIndex, "good"));
  };

  return { clue, mustahil };
};
