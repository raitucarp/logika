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
export const badgeY = (height: number) => BADGE_FOOT + height * HALF_UP;

/** A table row: text height, where the line starts (right of the plate's left edge, `lineDown` below it), its widest room. */
export interface Row {
  readonly height: number;
  readonly lineAt: number;
  readonly lineDown: number;
  readonly lineMax: number;
}

const front = (sprite: THREE.Sprite, order: number) => {
  sprite.material.depthTest = false;
  sprite.renderOrder = order;
  return sprite;
};

/** Scales a sprite of natural scale `base` to be `h` high (natural when `h` is 0), times `k`. */
const sized = ({ scale }: THREE.Sprite, base: THREE.Vector3, height: number, k = 1) => scale.copy(base).multiplyScalar((height > 0 ? height / base.y : 1) * k);

interface PlaqueMode {
  row: Row | null;
  badge: number;
  lift: number;
  isSelected: boolean;
}

export function makePlaque(spec: CabinetSpec, color: string, palette: GamePalette) {
  const { ink, paper, inkSoft, sage, soga, paperDeep } = palette;
  const { rule, id, name } = spec;
  const isLocked = !rule;
  const group = new THREE.Group();
  const look = { color: ink, background: paper, border: color, size: SIGN_SIZE };
  const sign = front(pickable(makeTextSprite(spec.sign, look), { sign: id }), 8);
  const badge = front(pickable(makeTextSprite(name, look), { sign: id }), 8);
  badge.visible = false;
  group.add(sign);
  const base = { sign: sign.scale.clone(), badge: badge.scale.clone(), line: new THREE.Vector3() };
  const tone: Record<Status, string> = { none: inkSoft, ok: sage, bad: soga };
  const mode: PlaqueMode = { row: null, badge: 0, lift: 0, isSelected: false };
  const line: { sprite: THREE.Sprite | null; text: string; status: Status; reserved: number } = { sprite: null, text: "", status: "none", reserved: 0 };

  const place = () => {
    const k = mode.isSelected ? PICKED : 1;
    const { row } = mode;
    // In the table the plate keeps its size (it would grow into the line column); the badge grows instead.
    sized(sign, base.sign, row?.height ?? 0, row ? 1 : k);
    sized(badge, base.badge, mode.badge, k);
    badge.position.y = badgeY(badge.scale.y) + mode.lift;
    badge.visible = mode.badge > 0;
    const { sprite } = line;
    if (!row) {
      sign.position.set(0, isLocked ? LINE_Y + 0.06 : SIGN_Y, 0);
      if (sprite) sized(sprite, base.line, 0);
      sprite?.position.set(0, LINE_Y, 0);
      return;
    }
    sign.position.copy(screenOffset(sign.scale.x / 2, 0));
    if (!sprite) return;
    const width = (base.line.x * row.height) / base.line.y;
    sized(sprite, base.line, row.height, Math.min(1, row.lineMax / width));
    sprite.position.copy(screenOffset(row.lineAt + sprite.scale.x / 2, -row.lineDown));
  };

  const drawLine = () => {
    if (line.sprite) {
      line.sprite.removeFromParent();
      line.sprite.material.map?.dispose();
      line.sprite.material.dispose();
    }
    const look = { color: ink, background: paperDeep, border: tone[line.status], size: LINE_SIZE };
    const sprite = front(pickable(makeTextSprite(line.text, look), { sign: id }), 7);
    base.line.copy(sprite.scale);
    group.add(sprite);
    line.sprite = sprite;
    place();
  };

  return {
    group,
    badge,
    /** Width of the plate shown `h` high. */
    plateWidth: (height: number) => (base.sign.x * height) / base.sign.y,
    /** Width of the current line shown `h` high, or of the reserved one if wider (0 for a plain cabinet). */
    lineWidth: (height: number) => (line.sprite ? Math.max(base.line.x / base.line.y, line.reserved) * height : 0),
    /** Keeps room in the table for a line that will appear later (e.g. the right answer). */
    reserve: (text: string) => {
      if (isLocked) return;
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
      if (isLocked || text === line.text) return;
      line.text = text;
      drawLine();
    },
    setStatus: (status: Status) => {
      if (status === line.status) return;
      line.status = status;
      if (!isLocked && line.text) drawLine();
    },
    setSelected: (isOn: boolean) => {
      mode.isSelected = isOn;
      place();
    },
  };
}

export type Plaque = ReturnType<typeof makePlaque>;
