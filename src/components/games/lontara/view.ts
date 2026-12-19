import * as THREE from "three";
import { includes } from "lodash-es";
import { P, match } from "ts-pattern";
import type { GamePalette } from "../engine";
import type { RoundInfo } from "./round";
import type { Scene } from "./scene";
import type { SessionState, Target } from "./state";
import { deskText } from "./text";
import type { Labels } from "./types";

/**
 * Keeps the house in step with the session state: one f ribbon per sign,
 * one g thread per written entry (bold while its spelling is picked), the
 * entry chips, the rings of picked and lit pieces, the hover ring and the
 * desk. `tick` lifts the picked sign and lets the tiles breathe.
 */
export function createView(labels: Labels, scene: Scene, palette: GamePalette, info: () => RoundInfo) {
  const { soga, sage, gold, paperDeep } = palette;
  const { signPos, cardPos, desk, layer, signInk } = scene;
  const flashed = ({ flash }: SessionState, kind: "signs" | "cards", id: string) => {
    if (!flash || !includes(flash[kind], id)) return null;
    return flash.tone === "bad" ? soga : sage;
  };

  const where = (target: Target): THREE.Vector3 | null =>
    match(target)
      .with({ sign: P.string }, ({ sign }) => signPos(sign))
      .with({ card: P.string }, ({ card }) => cardPos(card))
      .with({ button: "uji" }, () => desk.uji.group.position)
      .with({ button: "mustahil" }, () => desk.mustahil.group.position)
      .otherwise(() => null);

  const syncMarkers = (state: SessionState) => {
    const point = state.hover && !state.isDone ? where(state.hover) : null;
    scene.hover.visible = !!point;
    if (point) scene.hover.position.set(point.x, 0.05, point.z);
    scene.hover.scale.setScalar(state.hover?.button ? 1.4 : 1);
    desk.uji.setHot(state.hover?.button === "uji");
    desk.mustahil.setHot(state.hover?.button === "mustahil");
  };

  const sync = (state: SessionState) => {
    const round = info();
    const { table } = round;
    const sel = state.selected;
    table.signs.forEach((sign) => {
      const ring = sel?.sign === sign ? gold : flashed(state, "signs", sign);
      layer.signs.get(sign)?.setRing(ring);
      const from = signPos(sign);
      const to = cardPos(table.f[sign] ?? "");
      layer.fCords.get(sign)?.set(from && to ? { from, to, color: signInk[sign] ?? palette.ink } : null);
    });
    table.spellings.forEach((spelling) => {
      const card = layer.cards.get(spelling);
      const x = state.dict[spelling];
      const ring = sel?.card === spelling ? gold : flashed(state, "cards", spelling);
      card?.setRing(ring ?? (sel?.sign ? paperDeep : null));
      card?.setEntry(x ? { glyph: round.glyph(x), text: round.name(x), isFilled: true } : { glyph: undefined, text: labels.emptyEntry, isFilled: false });
      const from = cardPos(spelling);
      const to = x ? signPos(x) : null;
      layer.gCords.get(spelling)?.set(from && to ? { from, to, color: gold, isBold: sel?.card === spelling } : null);
    });
    const text = deskText(round, labels);
    desk.setText([text.title, text.sub, text.line]);
    syncMarkers(state);
  };

  const tick = (deltaSeconds: number, elapsed: number, state: SessionState) => {
    const { plan } = layer;
    if (!plan) return;
    info().table.signs.forEach((sign) => layer.signs.get(sign)?.pose(state.selected?.sign === sign, plan.glyphY, deltaSeconds, elapsed));
  };

  return { sync, syncMarkers, tick };
}

export type View = ReturnType<typeof createView>;
