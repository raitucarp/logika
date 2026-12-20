import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { makeDolah } from "./people";
import { type Plan } from "./plan";
import { PLANK, SIZE, type PlankSpot } from "./plan-sizes";
import { hitBox, label, retext, scaleText } from "./sprites";
import type { Target } from "./state";
import { createLine, SHEET, WOOD } from "./board-helpers";
export type PlankLook = "plain" | "hot" | "struck";

interface ShownState {
  text: string;
  look: PlankLook;
}

function makePlank(palette: GamePalette) {
  const { clay, ink, paper, nila, inkSoft, paperDeep } = palette;
  const group = new THREE.Group();
  const body = new THREE.Group();
  const block = makeBlock(1, PLANK.height, PLANK.depth, { color: clay, halftone: 0.35 }, 0.06);
  body.add(block);
  const styles = {
    plain: { color: ink, background: paper, border: ink, size: SIZE.button },
    hot: { color: paper, background: nila, border: ink, size: SIZE.button },
    struck: { color: inkSoft, background: paperDeep, border: inkSoft, size: SIZE.button },
  };
  const sign = label(" ", styles.plain);
  // Low, so it never reaches over the plank behind it on screen; the label is picked too.
  const hit = hitBox(1, PLANK.height + 0.2, PLANK.depth + 0.3);
  group.add(body, sign, hit);
  const shown: ShownState = { text: "", look: "plain" };
  const life = { age: 9, isHot: false };
  return {
    group,
    place: (spot: PlankSpot, plateY: number) => {
      group.position.set(spot.x, 0, spot.z);
      body.scale.x = spot.width;
      hit.scale.x = spot.width + 0.2;
      sign.position.y = plateY;
    },
    set: (text: string, look: PlankLook) => {
      if (text === shown.text && look === shown.look) return;
      Object.assign(shown, { text, look });
      retext(sign, text, styles[look]);
      block.material.color.set(look === "struck" ? inkSoft : clay);
    },
    bump: () => (life.age = 0),
    setHot: (isOn: boolean) => (life.isHot = isOn),
    tick: (deltaSeconds: number) => {
      life.age += deltaSeconds;
      const hop = Math.sin(Math.min(life.age * 9, Math.PI)) * 0.1 * Math.exp(-life.age * 2);
      body.position.y += (hop + (life.isHot ? 0.05 : 0) - body.position.y) * (1 - Math.exp(-deltaSeconds * 14));
    },
  };
}

export type Plank = ReturnType<typeof makePlank>;

interface LayoutState {
  plan: Plan | null;
}
const createHolder = ({ group }: Plank, index: number) => pickable(new THREE.Group(), { plank: index }).add(group);

interface Items {
  readonly text: string;
  readonly look: PlankLook;
  readonly target: Target;
}

export function makeBoard(palette: GamePalette, maxPlanks: number) {
  const { paper, ink, gold, soga } = palette;
  const group = new THREE.Group();
  const sheet = makeBlock(1, 1, 0.12, { color: SHEET, halftone: 0.3 }, 0.04);
  const frame = makeBlock(1, 0.14, 0.3, { color: WOOD, halftone: 0.4 }, 0.04);
  const dolah = makeDolah(palette);
  const styles = [
    { color: paper, size: SIZE.sub },
    { color: ink, background: paper, border: gold, size: SIZE.big },
    { color: paper, background: soga, border: ink, size: SIZE.title },
  ];
  const lines = map(styles, createLine);
  group.add(sheet, frame, dolah, ...lines);
  const createPlank = () => makePlank(palette);
  const planks = map(range(maxPlanks), createPlank);
  const holders = map(planks, createHolder);
  const shown = ["", "", ""];
  const layout: LayoutState = { plan: null };

  const place = (plan: Plan, parent: THREE.Object3D) => {
    const { boardX, boardZ, boardWidth, boardHeight, lineY } = plan;
    layout.plan = plan;
    group.position.set(boardX, 0, boardZ);
    sheet.scale.set(boardWidth, boardHeight, 1);
    frame.scale.x = boardWidth + 0.1;
    const placeLine = (line: THREE.Sprite, index: number) => {
      line.visible = index < lineY.length;
      line.position.set(0, lineY[index] ?? 0, 0.12);
    };
    lines.forEach(placeLine);
    dolah.position.set(boardWidth / 2 + 0.45, 0, 0.3);
    parent.add(group, ...holders);
    const scaleTextForPlace = (group: THREE.Group) => scaleText(group, plan.textScale);
    [group, ...holders].forEach(scaleTextForPlace);
  };

  /** Lines bottom to top: the rule or question, the label, the title. */
  const setText = (texts: string[]) => {
    const refreshLine = (text: string, index: number) => {
      if (text === shown[index]) return;
      shown[index] = text;
      retext(lines[index], text, styles[index]);
    };
    return texts.forEach(refreshLine);
  };

  /** Shows the planks of a round (spots from the plan) with their texts and looks. */
  const setPlanks = (spots: PlankSpot[], items: (Items | null)[]) => {
    const refreshPlank = ({ place, set }: Plank, index: number) => {
      const item = items[index];
      const spot = spots[index];
      holders[index].visible = !!item && !!spot;
      if (!item || !spot || !layout.plan) return;
      holders[index].userData = { pick: true, plank: index, ...item.target };
      place(spot, layout.plan.plateY);
      set(item.text, item.look);
    };
    return planks.forEach(refreshPlank);
  };

  const tick = (deltaSeconds: number, elapsed: number, hover: number | null) => {
    dolah.rotation.y = -0.5 + Math.sin(elapsed * 0.7) * 0.2;
    const animatePlank = ({ setHot, tick }: Plank, index: number) => {
      setHot(hover === index);
      tick(deltaSeconds);
    };
    planks.forEach(animatePlank);
  };

  return { group, planks, holders, place, setText, setPlanks, tick };
}

export type Board = ReturnType<typeof makeBoard>;
