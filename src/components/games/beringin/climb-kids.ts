import * as THREE from "three";
import { filter, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { makeRisoMaterial, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { makeKnot, type KnotView } from "./knots";
import { CLIMB, TEXT } from "./layout";
import type { ClimbLook } from "./look";
import { dropObject, label } from "./sprites";
import { makeTwig, type TwigView } from "./twigs";
import { addAll } from "@/lib/three-add";

/**
 * The row of children above Bonar: a knot per child with a chip telling the
 * size of its subtree ("3 simpul", "∞ simpul", "? simpul" under fog), a stub
 * vanishing into the fog, and a cut stump for a pruned child. A wide round
 * ends the row with "…": there are infinitely many children.
 */

export type KidState = "open" | "fog" | "cut" | "dead";

export interface KidLook {
  readonly label: string;
  readonly chip: string;
  readonly state: KidState;
}

export interface KidRow {
  readonly group: THREE.Group;
  readonly knots: (KnotView | null)[];
  readonly twigs: TwigView[];
  readonly spots: THREE.Vector3[];
}

const STUMP = "#8f8577";

export const kidSpot = ({ dx, dy }: ClimbLook, { x, y }: THREE.Vector3, index: number, n: number) => new THREE.Vector3(x + (index - (n - 1) / 2) * dx, y + dy, 0);

export function buildKids(look: ClimbLook, current: THREE.Vector3, kids: KidLook[], isWide: boolean, palette: GamePalette, ui: number): KidRow {
  const { ink, paperDeep, inkSoft, paper, nila } = palette;
  const { nameY, lift, dy } = look;
  const group = new THREE.Group();
  const n = kids.length + (isWide ? 1 : 0);
  const spots = map(kids, (_, index) => kidSpot(look, current, index, n));
  const twigs = map(spots, (spot, index) => {
    const isCut = kids[index].state === "cut";
    const end = isCut ? current.clone().lerp(spot, 0.45) : spot.clone().setY(spot.y - 0.2);
    return makeTwig(`kid${index}`, current.clone().setY(current.y + 0.1), end, { radius: 0.07 });
  });
  const knots = map(kids, (kidLook, index) => {
    const { state } = kidLook;
    if (state === "cut") return null;
    const name = nameY + lift(index, n);
    const view = makeKnot(`kid${index}`, kidLook.label, spots[index], palette, ui, { kid: index }, { name, tag: name + look.chip });
    view.setDim(state === "dead");
    const tone = match(state)
      .with("fog", () => ({ color: ink, background: paperDeep, border: inkSoft }))
      .with("dead", () => ({ color: paper, background: inkSoft, border: ink }))
      .otherwise(() => ({ color: paper, background: nila, border: ink }));
    const chip = pickable(label(kidLook.chip, { ...tone, size: TEXT.chip * ui }), state === "fog" ? { reveal: index } : { kid: index });
    chip.position.set(0, name + look.chip, 0);
    view.group.add(chip);
    group.add(view.group);
    return view;
  });
  const stubs = map(
    filter(range(kids.length), (index) => kids[index].state !== "cut"),
    (index) => makeTwig(`stub${index}`, spots[index].clone().setY(spots[index].y + 0.95), spots[index].clone().add(new THREE.Vector3(index % 2 ? 0.3 : -0.3, 1.7, 0)), { radius: 0.05 })
  );
  const stumps = map(
    filter(range(kids.length), (index) => kids[index].state === "cut"),
    (index) => {
      const sprite = label(kids[index].chip, { color: paper, background: STUMP, border: ink, size: TEXT.chip * ui });
      sprite.position.copy(current.clone().lerp(spots[index], 0.55)).setY(current.y + dy * 0.55 + 0.35);
      return sprite;
    }
  );
  const dots = isWide ? [label("…", { color: inkSoft, background: paper, size: TEXT.title * ui })] : [];
  dots.forEach(({ position }) => position.copy(kidSpot(look, current, kids.length, n)));
  addAll(group, ...map([...twigs, ...stubs], "group"), ...stumps, ...dots);
  return { group, knots, twigs: [...twigs, ...stubs], spots };
}

export const dropRow = (row: KidRow | null) => row && dropObject(row.group);

/** Drifting bands of mist above the row of children. */
export function makeFog(palette: GamePalette, look: ClimbLook) {
  const { fogWidth, dy, fog } = look;
  const width = fogWidth;
  const group = new THREE.Group();
  const bands = map([0, 1, 2], (index) => {
    const material = makeRisoMaterial({ color: palette.paper, transparent: true, opacity: 0.82 - index * 0.12, halftone: 0.15 });
    const band = new THREE.Mesh(new THREE.BoxGeometry(width - index * 0.6, 0.55, 0.05), material);
    band.position.set(0, CLIMB.y + dy + fog + index * 0.42, 0.4 - index * 0.2);
    band.userData.noFrame = true;
    return band;
  });
  addAll(group, ...bands);
  return { group, tick: (elapsed: number) => bands.forEach(({ position }, index) => (position.x = Math.sin(elapsed * 0.3 + index * 1.7) * 0.35)) };
}
