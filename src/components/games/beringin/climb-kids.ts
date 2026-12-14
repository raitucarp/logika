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
  label: string;
  chip: string;
  state: KidState;
}

export interface KidRow {
  group: THREE.Group;
  knots: (KnotView | null)[];
  twigs: TwigView[];
  spots: THREE.Vector3[];
}

const STUMP = "#8f8577";

export const kidSpot = (look: ClimbLook, cur: THREE.Vector3, i: number, n: number) => new THREE.Vector3(cur.x + (i - (n - 1) / 2) * look.dx, cur.y + look.dy, 0);

export function buildKids(look: ClimbLook, cur: THREE.Vector3, kids: KidLook[], wide: boolean, palette: GamePalette, ui: number): KidRow {
  const group = new THREE.Group();
  const n = kids.length + (wide ? 1 : 0);
  const spots = map(kids, (_, i) => kidSpot(look, cur, i, n));
  const twigs = map(spots, (s, i) => {
    const cut = kids[i].state === "cut";
    const end = cut ? cur.clone().lerp(s, 0.45) : s.clone().setY(s.y - 0.2);
    return makeTwig(`kid${i}`, cur.clone().setY(cur.y + 0.1), end, { radius: 0.07 });
  });
  const knots = map(kids, (k, i) => {
    if (k.state === "cut") return null;
    const name = look.nameY + look.lift(i, n);
    const view = makeKnot(`kid${i}`, k.label, spots[i], palette, ui, { kid: i }, { name, tag: name + look.chip });
    view.setDim(k.state === "dead");
    const tone = match(k.state)
      .with("fog", () => ({ color: palette.ink, background: palette.paperDeep, border: palette.inkSoft }))
      .with("dead", () => ({ color: palette.paper, background: palette.inkSoft, border: palette.ink }))
      .otherwise(() => ({ color: palette.paper, background: palette.nila, border: palette.ink }));
    const chip = pickable(label(k.chip, { ...tone, size: TEXT.chip * ui }), k.state === "fog" ? { reveal: i } : { kid: i });
    chip.position.set(0, name + look.chip, 0);
    view.group.add(chip);
    group.add(view.group);
    return view;
  });
  const stubs = map(
    filter(range(kids.length), (i) => kids[i].state !== "cut"),
    (i) => makeTwig(`stub${i}`, spots[i].clone().setY(spots[i].y + 0.95), spots[i].clone().add(new THREE.Vector3(i % 2 ? 0.3 : -0.3, 1.7, 0)), { radius: 0.05 })
  );
  const stumps = map(
    filter(range(kids.length), (i) => kids[i].state === "cut"),
    (i) => {
      const s = label(kids[i].chip, { color: palette.paper, background: STUMP, border: palette.ink, size: TEXT.chip * ui });
      s.position.copy(cur.clone().lerp(spots[i], 0.55)).setY(cur.y + look.dy * 0.55 + 0.35);
      return s;
    }
  );
  const dots = wide ? [label("…", { color: palette.inkSoft, background: palette.paper, size: TEXT.title * ui })] : [];
  dots.forEach((d) => d.position.copy(kidSpot(look, cur, kids.length, n)));
  addAll(group, ...map([...twigs, ...stubs], "group"), ...stumps, ...dots);
  return { group, knots, twigs: [...twigs, ...stubs], spots };
}

export const dropRow = (row: KidRow | null) => row && dropObject(row.group);

/** Drifting bands of mist above the row of children. */
export function makeFog(palette: GamePalette, look: ClimbLook) {
  const width = look.fogWidth;
  const group = new THREE.Group();
  const bands = map([0, 1, 2], (i) => {
    const mat = makeRisoMaterial({ color: palette.paper, transparent: true, opacity: 0.82 - i * 0.12, halftone: 0.15 });
    const band = new THREE.Mesh(new THREE.BoxGeometry(width - i * 0.6, 0.55, 0.05), mat);
    band.position.set(0, CLIMB.y + look.dy + look.fog + i * 0.42, 0.4 - i * 0.2);
    band.userData.noFrame = true;
    return band;
  });
  addAll(group, ...bands);
  return { group, tick: (elapsed: number) => bands.forEach((b, i) => (b.position.x = Math.sin(elapsed * 0.3 + i * 1.7) * 0.35)) };
}
