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

export const kidSpot = ({ deltaX, deltaY }: ClimbLook, { x, y }: THREE.Vector3, index: number, kidCount: number) =>
  new THREE.Vector3(x + (index - (kidCount - 1) / 2) * deltaX, y + deltaY, 0);

export function buildKids(
  look: ClimbLook,
  current: THREE.Vector3,
  kids: KidLook[],
  isWide: boolean,
  palette: GamePalette,
  ui: number
): KidRow {
  const { ink, paperDeep, inkSoft, paper, nila } = palette;
  const { nameY, lift, deltaY } = look;
  const group = new THREE.Group();
  const spotCount = kids.length + (isWide ? 1 : 0);
  const createSpot = (_: KidLook, index: number) => kidSpot(look, current, index, spotCount);
  const spots = map(kids, createSpot);
  const createTwig = (spot: THREE.Vector3, index: number) => {
    const isCut = kids[index].state === "cut";
    const end = isCut ? current.clone().lerp(spot, 0.45) : spot.clone().setY(spot.y - 0.2);
    return makeTwig(`kid${index}`, current.clone().setY(current.y + 0.1), end, { radius: 0.07 });
  };
  const twigs = map(spots, createTwig);
  const createKnot = (kidLook: KidLook, index: number) => {
    const { state } = kidLook;
    if (state === "cut") return null;
    const name = nameY + lift(index, spotCount);
    const view = makeKnot(
      `kid${index}`,
      kidLook.label,
      spots[index],
      palette,
      ui,
      { kid: index },
      { name, tag: name + look.chip }
    );
    view.setDimmed(state === "dead");
    const whenFog = () => ({ color: ink, background: paperDeep, border: inkSoft });
    const whenDead = () => ({ color: paper, background: inkSoft, border: ink });
    const otherwiseTone = () => ({ color: paper, background: nila, border: ink });
    const tone = match(state).with("fog", whenFog).with("dead", whenDead).otherwise(otherwiseTone);
    const chip = pickable(
      label(kidLook.chip, { ...tone, size: TEXT.chip * ui }),
      state === "fog" ? { reveal: index } : { kid: index }
    );
    chip.position.set(0, name + look.chip, 0);
    view.group.add(chip);
    group.add(view.group);
    return view;
  };
  const knots = map(kids, createKnot);
  const isNotCut = (index: number) => kids[index].state !== "cut";
  const createStub = (index: number) =>
    makeTwig(
      `stub${index}`,
      spots[index].clone().setY(spots[index].y + 0.95),
      spots[index].clone().add(new THREE.Vector3(index % 2 ? 0.3 : -0.3, 1.7, 0)),
      { radius: 0.05 }
    );
  const stubs = map(filter(range(kids.length), isNotCut), createStub);
  const isCutForStumps = (index: number) => kids[index].state === "cut";
  const createStump = (index: number) => {
    const sprite = label(kids[index].chip, { color: paper, background: STUMP, border: ink, size: TEXT.chip * ui });
    sprite.position.copy(current.clone().lerp(spots[index], 0.55)).setY(current.y + deltaY * 0.55 + 0.35);
    return sprite;
  };
  const stumps = map(filter(range(kids.length), isCutForStumps), createStump);
  const dots = isWide ? [label("…", { color: inkSoft, background: paper, size: TEXT.title * ui })] : [];
  const copyPosition = ({ position }: THREE.Sprite) => position.copy(kidSpot(look, current, kids.length, spotCount));
  dots.forEach(copyPosition);
  addAll(group, ...map([...twigs, ...stubs], "group"), ...stumps, ...dots);
  return { group, knots, twigs: [...twigs, ...stubs], spots };
}

export const dropRow = (row: KidRow | null) => row && dropObject(row.group);

/** Drifting bands of mist above the row of children. */
export function makeFog(palette: GamePalette, look: ClimbLook) {
  const { fogWidth, deltaY, fog } = look;
  const width = fogWidth;
  const group = new THREE.Group();
  const createBand = (index: number) => {
    const material = makeRisoMaterial({
      color: palette.paper,
      transparent: true,
      opacity: 0.82 - index * 0.12,
      halftone: 0.15,
    });
    const band = new THREE.Mesh(new THREE.BoxGeometry(width - index * 0.6, 0.55, 0.05), material);
    band.position.set(0, CLIMB.y + deltaY + fog + index * 0.42, 0.4 - index * 0.2);
    band.userData.noFrame = true;
    return band;
  };
  const bands = map([0, 1, 2], createBand);
  addAll(group, ...bands);
  return {
    group,
    tick: (elapsed: number) => {
      const setPositionX = ({ position }: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>, index: number) =>
        (position.x = Math.sin(elapsed * 0.3 + index * 1.7) * 0.35);
      return bands.forEach(setPositionX);
    },
  };
}
