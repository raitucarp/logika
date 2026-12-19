import * as THREE from "three";
import { EASE, makeFigure } from "../engine";
import type { GamePalette, Tweener } from "../engine";
import { buildKids, dropRow, makeFog, type KidLook, type KidRow } from "./climb-kids";
import { makeKnot, type KnotView } from "./knots";
import { CLIMB } from "./layout";
import type { ClimbLook } from "./look";
import { dropObject } from "./sprites";
import { makeTwig, type TwigView } from "./twigs";

/**
 * Bonar's endless climb, seen through a fixed window: his knot near the
 * bottom, its children above, the fog beyond. Climbing moves Bonar up a twig
 * and then slides the whole track down so his new knot takes the old place;
 * the route below sinks out of sight. A dead end sends him up and back.
 */

const GROUND_CUT = 0.25;
const SEAT = new THREE.Vector3(-0.36, -0.05, 0.2);

interface ClimbViewState {
  cur: THREE.Vector3;
  knots: KnotView[];
  twigs: TwigView[];
  row: KidRow | null;
  isBob: boolean;
}

export function createClimbView(palette: GamePalette, ui: number, tween: Tweener, look: ClimbLook) {
  const { nameY, chip } = look;
  const { nila, soga } = palette;
  const group = new THREE.Group();
  const track = new THREE.Group();
  const bonar = makeFigure(nila, soga);
  bonar.scale.setScalar(0.55);
  const fog = makeFog(palette, look);
  group.add(track, fog.group);
  const st: ClimbViewState = {
    cur: new THREE.Vector3(0, CLIMB.y, 0),
    knots: [],
    twigs: [],
    row: null,
    isBob: true,
  };

  const reset = (rootLabel: string) => {
    track.remove(bonar);
    track.children.slice().forEach(dropObject);
    track.position.set(0, 0, 0);
    const root = makeKnot("climb-root", rootLabel, st.cur.set(0, CLIMB.y, 0).clone(), palette, ui, { climb: true }, { name: nameY, tag: nameY + chip });
    const trunk = makeTwig("trunk", new THREE.Vector3(0, -0.05, 0), st.cur.clone().setY(CLIMB.y - 0.2), { radius: 0.17 });
    Object.assign(st, { knots: [root], twigs: [trunk], row: null });
    bonar.position.copy(st.cur).add(SEAT);
    track.add(root.group, trunk.group, bonar);
  };

  const showKids = (kids: KidLook[], isWide: boolean) => {
    dropRow(st.row);
    st.row = buildKids(look, st.cur, kids, isWide, palette, ui);
    track.add(st.row.group);
  };

  const spotOf = (index: number) => st.row?.spots[index] ?? st.cur;

  /** Bonar climbs to child i, which becomes his knot (labelled with the route so far). */
  const climbTo = async (index: number, label: string) => {
    const to = spotOf(index).clone();
    st.isBob = false;
    await tween.to(bonar.position, { x: to.x + SEAT.x, y: to.y + SEAT.y }, 0.55, EASE.inOutCubic);
    const knot = makeKnot(`climb${st.knots.length}`, label, to, palette, ui, { climb: true }, { name: nameY, tag: nameY + chip });
    const twig = makeTwig(`path${st.knots.length}`, st.cur.clone().setY(st.cur.y + 0.1), to.clone().setY(to.y - 0.2), { radius: 0.08 });
    dropRow(st.row);
    st.row = null;
    track.add(knot.group, twig.group);
    Object.assign(st, { cur: to, knots: [...st.knots, knot], twigs: [...st.twigs, twig] });
    await tween.to(track.position, { x: -to.x, y: CLIMB.y - to.y }, 0.6, EASE.inOutCubic);
    st.isBob = true;
  };

  /** Bonar climbs into a finite child, finds no way on, and comes back down. */
  const deadEnd = async (index: number) => {
    const to = spotOf(index);
    st.isBob = false;
    await tween.to(bonar.position, { x: to.x + SEAT.x, y: to.y + SEAT.y + 0.5 }, 0.5, EASE.inOutCubic);
    await tween.wait(0.35);
    await tween.to(bonar.position, { x: st.cur.x + SEAT.x, y: st.cur.y + SEAT.y }, 0.5, EASE.inOutCubic);
    st.isBob = true;
  };

  /** World-ish (site) point of child i, for bursts and floating text. */
  const kidPoint = (index: number) => spotOf(index).clone().add(track.position);

  const tick = (deltaSeconds: number, elapsed: number) => {
    fog.tick(elapsed);
    st.knots.forEach(({ tick, group }) => {
      tick(deltaSeconds, elapsed);
      const isShown = group.position.y + track.position.y > GROUND_CUT;
      group.visible = isShown;
      group.userData.pick = isShown;
    });
    st.twigs.forEach(({ tick }) => tick(deltaSeconds));
    st.row?.knots.forEach((knotView) => knotView?.tick(deltaSeconds, elapsed));
    st.row?.twigs.forEach(({ tick }) => tick(deltaSeconds));
    if (st.isBob) bonar.position.y = st.cur.y + SEAT.y + Math.abs(Math.sin(elapsed * 2.4)) * 0.05;
  };

  return { group, reset, showKids, climbTo, deadEnd, kidPoint, row: () => st.row, cur: () => st.cur.clone().add(track.position), tick };
}

export type ClimbView = ReturnType<typeof createClimbView>;
