import { constant, includes, some } from "lodash-es";
import { match } from "ts-pattern";
import type { Labels, Step, Item } from "./types";
import type { Scene } from "./scene";
import { ropesFor } from "./rope-list";
import { memberOf } from "./links";
import { backward, forward } from "./sets";
import { keyOf, type SessionState } from "./state";
import { keyText } from "./text";
import { wordsOf } from "./words";
import type { Link } from "./links";
import type { RowView } from "./rows";
import type {
  PoseSlotInput,
  SetHotButtonInput,
  SetHotCardInput,
  SetHotKeyInput,
  SetTextKeyInput,
  SynchronizeCardInput,
  SynchronizeSlotInput,
} from "./view-types";
import { otherwiseLook, whenCardOfIndex, whenInCrossed } from "./view-helpers";
import { createPartnerView } from "./partner-view";

/**
 * Keeps the feast in step with the session state: rings at the feet of
 * selected, lit, asked or broken items, the ↺ of repeated list entries, the
 * far slots of an endless row, the ropes, the panel (cards, key caps, the
 * glowing Hitung button while Amaq Jamil offers) and the hover ring.
 */
export function createView(labels: Labels, scene: Scene) {
  const { farAsk, crossMark, listJoin, skipMark } = labels;
  const { palette, layer, where, ropes } = scene;
  const { farState } = createPartnerView({ farAsk, crossMark, listJoin, layer });

  /** Ring colour of an item, or null. */
  const ring = (step: Step, state: SessionState, row: number, id: string, lit: string[]) => {
    const key = `${row}:${id}`;
    if (state.flash && includes(state.flash.keys, key)) return state.flash.tone === "bad" ? palette.soga : palette.sage;
    if (state.selected && keyOf(state.selected) === key) return palette.gold;
    if (step.kind === "pasang" && state.asking !== null && (step.asks ?? [])[state.asking] === id) return palette.nila;
    if (includes(lit, key)) return palette.gold;
    const card = step.kind === "aturan" && state.card !== null ? step.cards[state.card] : null;
    if (!card || step.kind !== "aturan") return null;
    const probe =
      row === 0 ? forward(card.rule, step.rows[1].set, Number(id)) : backward(card.rule, step.rows[0].set, Number(id));
    return probe.kind === "ok" ? null : palette.soga;
  };

  /** ↺ on a repeated list entry whose member already has a rope through another entry. */
  const skipped = (step: Step, state: SessionState, row: number, id: string) => {
    if (step.kind === "aturan" || row !== 0) return false;
    const currentRow = step.rows[0];
    const member = memberOf(currentRow, id);
    const hasItemId = (item: Item) => item.id === id;
    const isOtherEntryRope = ({ up, first }: Link) =>
      up === 0 && first !== id && memberOf(currentRow, first) === member;
    return !!currentRow.items.find(hasItemId)?.of && some(state.links, isOtherEntryRope);
  };

  const synchronizeMarkers = (state: SessionState) => {
    const at = state.hover && !state.isDone ? where(state.hover) : null;
    scene.hover.visible = !!at;
    if (at) scene.hover.position.set(at.x, 0.05, at.z);
    const setHotButton = ({ setHot, id }: SetHotButtonInput) => setHot(state.hover?.button === id);
    layer.panel?.buttons.forEach(setHotButton);
    const setHotKey = ({ setHot, id }: SetHotKeyInput) => setHot(state.hover?.key === id);
    layer.panel?.keys.forEach(setHotKey);
    const setHotCard = ({ setHot }: SetHotCardInput, index: number) => setHot(state.hover?.card === index);
    layer.panel?.cards.forEach(setHotCard);
  };

  const synchronize = (step: Step, state: SessionState) => {
    const farView = farState(step, state);
    const synchronizeRow = (otherRow: RowView, row: number): void => {
      const synchronizeSlot = ({ setRing, id, setMark }: SynchronizeSlotInput) => {
        setRing(ring(step, state, row, id, farView.lit));
        setMark(skipped(step, state, row, id) ? skipMark : null);
      };
      otherRow.slots.forEach(synchronizeSlot);
      const text = farView.texts[row] ?? null;
      if (otherRow.far) otherRow.far.group.visible = text !== null;
      if (otherRow.far && text !== null) otherRow.far.setText(text);
    };
    layer.rows.forEach(synchronizeRow);
    ropes.set(ropesFor(step, state, scene));
    const words = wordsOf(labels, step);
    const { panel } = layer;
    const synchronizeCard = ({ setLook }: SynchronizeCardInput, index: number) => {
      const isInCrossed = () => includes(state.crossed, index);
      const look = match(state)
        .when(isInCrossed, whenInCrossed)
        .when(constant(state.card === index), whenCardOfIndex)
        .otherwise(otherwiseLook);
      setLook(look);
    };
    panel?.cards.forEach(synchronizeCard);
    const setTextKey = ({ setText, id }: SetTextKeyInput) =>
      setText(keyText(labels, id, words, state.checking !== null, state.buffer));
    panel?.keys.forEach(setTextKey);
    panel?.button("count")?.setGlow(state.offerLeft !== null);
    synchronizeMarkers(state);
  };

  const tick = (deltaSeconds: number, state: SessionState) => {
    const poseRowSlots = ({ slots }: RowView, row: number): void => {
      const poseSlot = ({ pose, id }: PoseSlotInput) =>
        pose(state.hover?.item?.row === row && state.hover.item.id === id && !state.isDone, deltaSeconds);
      return slots.forEach(poseSlot);
    };
    return layer.rows.forEach(poseRowSlots);
  };

  return { synchronize, synchronizeMarkers, tick };
}

export type View = ReturnType<typeof createView>;
