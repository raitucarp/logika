import * as THREE from "three";
import { makeTextSprite, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { screenOffset } from "./frame";
import type { CabinetSpec } from "./types";

/**
 * The words of one cabinet: its rule plate (name included), the live line
 * with what it holds now, and a name badge on its crown. On wide canvases
 * plate and line float above the cabinet and the badge is hidden; on
 * portrait canvases plate and line become one row of the table above the
 * hall (`dock`), and the badge above its crown names the cabinet in the room.
 */

const SIGN_Y = 2.02;
const LINE_Y = 1.74;
const SIGN_SIZE = 0.24;
const LINE_SIZE = 0.2;
/** Height (crown and mirror ring) the badge's lower edge clears. */
const BADGE_FOOT = 1.62;
const PICKED = 1.15;
/** World height that lifts a sprite's centre by half its screen height. */
const HALF_UP = Math.sqrt(6) / 4;

export type Status = "none" | "ok" | "bad";

/** Height of the centre of a badge `h` high above its cabinet's base (before any lift). */
export const badgeY = (h: number) => BADGE_FOOT + h * HALF_UP;

/** A table row: text height, where the line starts (right of the plate's left edge, `lineDown` below it), its widest room. */
export interface Row {
  height: number;
  lineAt: number;
  lineDown: number;
  lineMax: number;
}

const front = (s: THREE.Sprite, order: number) => {
  s.material.depthTest = false;
  s.renderOrder = order;
  return s;
};

/** Scales a sprite of natural scale `base` to be `h` high (natural when `h` is 0), times `k`. */
const sized = (s: THREE.Sprite, base: THREE.Vector3, h: number, k = 1) => s.scale.copy(base).multiplyScalar((h > 0 ? h / base.y : 1) * k);

export function makePlaque(spec: CabinetSpec, color: string, palette: GamePalette) {
  const locked = !spec.rule;
  const group = new THREE.Group();
  const look = { color: palette.ink, background: palette.paper, border: color, size: SIGN_SIZE };
  const sign = front(pickable(makeTextSprite(spec.sign, look), { sign: spec.id }), 8);
  const badge = front(pickable(makeTextSprite(spec.name, look), { sign: spec.id }), 8);
  badge.visible = false;
  group.add(sign);
  const base = { sign: sign.scale.clone(), badge: badge.scale.clone(), line: new THREE.Vector3() };
  const tone: Record<Status, string> = { none: palette.inkSoft, ok: palette.sage, bad: palette.soga };
  const mode = { row: null as Row | null, badge: 0, lift: 0, selected: false };
  const line = { sprite: null as THREE.Sprite | null, text: "", status: "none" as Status, reserved: 0 };

  const place = () => {
    const k = mode.selected ? PICKED : 1;
    const row = mode.row;
    // In the table the plate keeps its size (it would grow into the line column); the badge grows instead.
    sized(sign, base.sign, row?.height ?? 0, row ? 1 : k);
    sized(badge, base.badge, mode.badge, k);
    badge.position.y = badgeY(badge.scale.y) + mode.lift;
    badge.visible = mode.badge > 0;
    const s = line.sprite;
    if (!row) {
      sign.position.set(0, locked ? LINE_Y + 0.06 : SIGN_Y, 0);
      if (s) sized(s, base.line, 0);
      s?.position.set(0, LINE_Y, 0);
      return;
    }
    sign.position.copy(screenOffset(sign.scale.x / 2, 0));
    if (!s) return;
    const w = (base.line.x * row.height) / base.line.y;
    sized(s, base.line, row.height, Math.min(1, row.lineMax / w));
    s.position.copy(screenOffset(row.lineAt + s.scale.x / 2, -row.lineDown));
  };

  const drawLine = () => {
    if (line.sprite) {
      line.sprite.removeFromParent();
      line.sprite.material.map?.dispose();
      line.sprite.material.dispose();
    }
    const look = { color: palette.ink, background: palette.paperDeep, border: tone[line.status], size: LINE_SIZE };
    const sprite = front(pickable(makeTextSprite(line.text, look), { sign: spec.id }), 7);
    base.line.copy(sprite.scale);
    group.add(sprite);
    line.sprite = sprite;
    place();
  };

  return {
    group,
    badge,
    /** Width of the plate shown `h` high. */
    plateWidth: (h: number) => (base.sign.x * h) / base.sign.y,
    /** Width of the current line shown `h` high, or of the reserved one if wider (0 for a plain cabinet). */
    lineWidth: (h: number) => (line.sprite ? Math.max(base.line.x / base.line.y, line.reserved) * h : 0),
    /** Keeps room in the table for a line that will appear later (e.g. the right answer). */
    reserve: (text: string) => {
      if (locked) return;
      const probe = makeTextSprite(text, { size: 1 });
      line.reserved = probe.scale.x;
      probe.material.map?.dispose();
      probe.material.dispose();
    },
    /** Plate and line in a table row (portrait) or above the cabinet (`null`). */
    dock: (row: Row | null) => {
      mode.row = row;
      place();
    },
    /** Badge height (0 hides it) and its extra world lift. */
    setBadge: (height: number, lift = 0) => {
      Object.assign(mode, { badge: height, lift });
      place();
    },
    setLine: (text: string) => {
      if (locked || text === line.text) return;
      line.text = text;
      drawLine();
    },
    setStatus: (s: Status) => {
      if (s === line.status) return;
      line.status = s;
      if (!locked && line.text) drawLine();
    },
    setSelected: (on: boolean) => {
      mode.selected = on;
      place();
    },
  };
}

export type Plaque = ReturnType<typeof makePlaque>;
