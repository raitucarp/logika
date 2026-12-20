import { constant } from "lodash-es";
import { P, match } from "ts-pattern";
import { laneBeaten, positionOf } from "./rules";
import type { BarLook, BodyLook, NameLook, Row } from "./rows";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { cardName, cellText, fill } from "./card-text";
import type { Labels, Mode } from "./types";
import type * as THREE from "three";
import type { Step } from "./types";

interface SynchronizeCardBarInput {
  group: THREE.Group;
  set: (look: BarLook, newText: string) => void;
}

interface WhenBeatenOrSameOrFreshInput {
  look: "same" | "fresh" | "beaten";
}

const whenBeatenOrSameOrFresh = ({ look: markedLook }: WhenBeatenOrSameOrFreshInput) => markedLook;

export interface CardViewContext {
  labels: Labels;
  step: (sessionState: SessionState) => Step;
  rows: Scene["rows"];
  layer: Scene["layer"];
}

export const createCardView = ({ labels, step, rows, layer }: CardViewContext) => {
  const barFor = (mode: Mode, cellValue: number | null, position: number, isHidden: boolean): [BarLook, string] => {
    if (isHidden) return ["back", labels.backCell];
    if (cellValue === null) return ["unknown", labels.unknownCell];
    if (mode === "fungsi") return ["num", String(cellValue)];
    return [cellValue === 1 ? "on" : "off", cellText(labels, mode, cellValue, position)];
  };

  const fillRow = (state: SessionState, { bars }: Row, values: (number | null)[], isHidden: boolean) => {
    const synchronizeCardBar = ({ group, set }: SynchronizeCardBarInput, index: number) => {
      group.visible = index < state.book.size;
      const [look, barText] = barFor(state.book.mode, values[index] ?? null, positionOf(state.book, index), isHidden);
      set(look, barText);
    };
    return bars.forEach(synchronizeCardBar);
  };

  const synchronizeCards = (state: SessionState) => {
    const { book } = state;
    const currentStep = step(state);
    const shouldReveal = currentStep.kind === "susun" && !!currentStep.reveal;
    const synchronizeCardRow = (row: Row, index: number) => {
      const { group, setName, setBody } = row;
      group.visible = index < book.size;
      if (index >= book.size) return;
      const isHidden = shouldReveal && index > state.lane;
      fillRow(state, row, book.cards[index] ?? [], isHidden);
      const name = cardName(labels, book.mode, index + 1);
      const isBeaten = laneBeaten(book, state.counter, index);
      const look = match(state)
        .returnType<NameLook>()
        .when(constant(isBeaten), constant("beaten"))
        .when(constant(state.survived === index), constant("same"))
        .when(constant(state.fresh === index), constant("fresh"))
        .otherwise(constant("plain"));
      const whenBeaten = () => fill(labels.nameBeaten, { name });
      const whenSame = () => fill(labels.nameSame, { name });
      const text = match(look).with("beaten", whenBeaten).with("same", whenSame).otherwise(constant(name));
      setName(text, look);
      const body = match({ look, isHidden })
        .returnType<BodyLook>()
        .with({ isHidden: true }, constant("back"))
        .with({ look: P.union("beaten", "same", "fresh") }, whenBeatenOrSameOrFresh)
        .otherwise(constant("plain"));
      setBody(body);
    };
    rows().forEach(synchronizeCardRow);
  };

  const synchronizeGhost = (state: SessionState) => {
    const ghost = layer.board?.ghost;
    if (!ghost) return;
    const currentStep = step(state);
    if (currentStep.kind === "tanya" && currentStep.bluff) {
      fillRow(state, ghost, state.counter, false);
      ghost.setName(
        fill(labels.bluffName, { card: cardName(labels, state.book.mode, currentStep.cardNumber) }),
        "same"
      );
      return ghost.setBody("same");
    }
    const synchronizeGhostBar = ({ group, set }: SynchronizeCardBarInput, index: number) => {
      group.visible = index < state.book.size;
      set("ghost", "");
    };
    ghost.bars.forEach(synchronizeGhostBar);
    ghost.setName(labels.dotsDown, "ghost");
    ghost.setBody("ghost");
  };

  return { fillRow, synchronizeCards, synchronizeGhost };
};
