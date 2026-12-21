import type * as THREE from "three";
import { constant, filter, includes } from "lodash-es";
import { match, P } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import { sameTile, type Tile } from "./board-tiles";
import { moveCursor, springOf, type SessionState } from "./state";
import type { Controller } from "./controller";
import type { SceneHandles } from "./scene";
import type { Specification } from "./types";
import type { SpringState } from "./rules";

interface WhenHeldAndWithSpringInput {
  hit: { spring: string };
}

interface WhenHeldAndWithTileInput {
  hit: { readonly spring?: string | undefined; readonly action?: string | undefined; tile: Tile };
}

interface WhenWithSpringInput {
  hit: { spring: string; readonly tile?: Tile | undefined; readonly action?: string | undefined };
}

interface Hit {
  readonly tile?: Tile;
  readonly spring?: string;
  readonly action?: string;
}

const ARROWS: Record<string, [number, number]> = {
  ArrowRight: [1, 0],
  ArrowLeft: [-1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** Maps pointer and keyboard input to controller actions (click, drag-and-drop, keys). */
export function createInput(
  stage: IsometricStage,
  specification: Specification,
  state: SessionState,
  scene: SceneHandles,
  controller: Controller
) {
  const { release, drop, touchSpring, place, hoverAt } = controller;
  const { sources } = specification;
  const { root, pick } = stage;
  const targets = (): THREE.Object3D[] => {
    const held = state.held ? scene.shrines.get(state.held)?.group : undefined;
    const isNotHeld = (child: THREE.Object3D) => child !== held;
    return filter(root.children, isNotHeld);
  };
  const hitAt = ({ clientX, clientY }: StagePointer): Hit => {
    const node = pick(clientX, clientY, targets());
    return node?.userData ?? {};
  };
  /** Board tile under a hit: a tile, a crop, or a placed spring. */
  const tileOf = ({ tile, spring }: Hit): Tile | null =>
    tile ?? (spring ? (springOf(state, spring)?.at ?? null) : null);

  const onDown = (hit: Hit) => {
    const whenFlow = () => release();
    const whenHeldAndWithSpring = ({ hit: springHit }: WhenHeldAndWithSpringInput) =>
      springHit.spring === state.held ? drop() : touchSpring(springHit.spring ?? "");
    const whenHeldAndWithTile = ({ hit: tileHit }: WhenHeldAndWithTileInput) => tileHit.tile && place(tileHit.tile);
    const whenHeld = () => drop();
    const whenWithSpring = ({ hit: springHit }: WhenWithSpringInput) => touchSpring(springHit.spring ?? "");
    return match({ hit, isHeld: !!state.held })
      .with({ hit: { action: "flow" } }, whenFlow)
      .with({ isHeld: true, hit: { spring: P.string } }, whenHeldAndWithSpring)
      .with({ isHeld: true, hit: { tile: P.nonNullable } }, whenHeldAndWithTile)
      .with({ isHeld: true }, whenHeld)
      .with({ hit: { spring: P.string } }, whenWithSpring)
      .otherwise(constant(undefined));
  };

  const onUp = (hit: Hit) => {
    const tile = tileOf(hit);
    const from = state.pressAt;
    state.pressAt = null;
    if (state.held && from && tile && !sameTile(tile, from)) place(tile);
  };

  const onPointer = (pointer: StagePointer) => {
    const { kind } = pointer;
    if (state.isDone) return;
    state.isUsingKeyboard = false;
    const hit = hitAt(pointer);
    if (kind === "move") return hoverAt(tileOf(hit));
    if (state.isBusy) return;
    if (kind === "down") onDown(hit);
    else onUp(hit);
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const arrow = ARROWS[key];
    const digit = Number(key);
    const whenEnter = () => {
      release();
      return true;
    };
    const whenEscape = () => {
      drop();
      return true;
    };
    const whenSpace = () => {
      state.isUsingKeyboard = true;
      const isSpringAtCursor = ({ at }: SpringState) => sameTile(at, state.cursor);
      const spring = state.springs.find(isSpringAtCursor);
      const canPlace = !state.isBusy && state.held;
      if (canPlace) place(state.cursor);
      if (!canPlace && spring) touchSpring(spring.id);
      return true;
    };
    const whenHasArrow = () => {
      state.isUsingKeyboard = true;
      state.cursor = moveCursor(specification, state.cursor, arrow[0], arrow[1]);
      hoverAt(state.cursor);
      return true;
    };
    const isSourceDigit = () => includes([1, 2, 3, 4, 5, 6, 7, 8, 9], digit) && digit <= sources.length;
    const whenSourceDigit = () => {
      state.isUsingKeyboard = true;
      touchSpring(sources[digit - 1].id);
      return true;
    };
    return match(key)
      .with("Enter", whenEnter)
      .with("Escape", whenEscape)
      .with(" ", whenSpace)
      .when(constant(!!arrow), whenHasArrow)
      .when(isSourceDigit, whenSourceDigit)
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
