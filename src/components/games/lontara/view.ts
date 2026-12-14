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
  const flashed = (state: SessionState, kind: "signs" | "cards", id: string) =>
    state.flash && includes(state.flash[kind], id) ? (state.flash.tone === "bad" ? palette.soga : palette.sage) : null;

  const where = (t: Target): THREE.Vector3 | null =>
    match(t)
      .with({ sign: P.string }, ({ sign }) => scene.signPos(sign))
      .with({ card: P.string }, ({ card }) => scene.cardPos(card))
      .with({ button: "uji" }, () => scene.desk.uji.group.position)
      .with({ button: "mustahil" }, () => scene.desk.mustahil.group.position)
      .otherwise(() => null);

  const syncMarkers = (state: SessionState) => {
    const h = state.hover && !state.done ? where(state.hover) : null;
    scene.hover.visible = !!h;
    if (h) scene.hover.position.set(h.x, 0.05, h.z);
    scene.hover.scale.setScalar(state.hover?.button ? 1.4 : 1);
    scene.desk.uji.setHot(state.hover?.button === "uji");
    scene.desk.mustahil.setHot(state.hover?.button === "mustahil");
  };

  const sync = (state: SessionState) => {
    const r = info();
    const t = r.table;
    const sel = state.selected;
    t.signs.forEach((x) => {
      const ring = sel?.sign === x ? palette.gold : flashed(state, "signs", x);
      scene.layer.signs.get(x)?.setRing(ring);
      const from = scene.signPos(x);
      const to = scene.cardPos(t.f[x] ?? "");
      scene.layer.fCords.get(x)?.set(from && to ? { from, to, color: scene.signInk[x] ?? palette.ink } : null);
    });
    t.spellings.forEach((y) => {
      const card = scene.layer.cards.get(y);
      const x = state.dict[y];
      const ring = sel?.card === y ? palette.gold : flashed(state, "cards", y);
      card?.setRing(ring ?? (sel?.sign ? palette.paperDeep : null));
      card?.setEntry(x ? { glyph: r.glyph(x), text: r.name(x), filled: true } : { glyph: undefined, text: labels.emptyEntry, filled: false });
      const from = scene.cardPos(y);
      const to = x ? scene.signPos(x) : null;
      scene.layer.gCords.get(y)?.set(from && to ? { from, to, color: palette.gold, bold: sel?.card === y } : null);
    });
    const text = deskText(r, labels);
    scene.desk.setText([text.title, text.sub, text.line]);
    syncMarkers(state);
  };

  const tick = (dt: number, elapsed: number, state: SessionState) => {
    const plan = scene.layer.plan;
    if (!plan) return;
    info().table.signs.forEach((x) => scene.layer.signs.get(x)?.pose(state.selected?.sign === x, plan.glyphY, dt, elapsed));
  };

  return { sync, syncMarkers, tick };
}

export type View = ReturnType<typeof createView>;
