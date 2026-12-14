import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { makeDolah } from "./people";
import { PLANK, SIZE, type Plan, type PlankSpot } from "./plan";
import { hitBox, label, retext, scaleText } from "./sprites";
import type { Target } from "./state";

/**
 * Iman's firing sheet on the near bank: a board with three lines (who
 * speaks, the set or proposal in large type, the rule or question), Wak
 * Dolah beside it, and wooden planks in front to press: Mulai and the tempo
 * in a volley, the answers in a judgement.
 */

const WOOD = "#7a4a2a";
const SHEET = "#2f3a3a";
export type PlankLook = "plain" | "hot" | "struck";

function makePlank(palette: GamePalette) {
  const group = new THREE.Group();
  const body = new THREE.Group();
  const block = makeBlock(1, PLANK.h, PLANK.d, { color: palette.clay, halftone: 0.35 }, 0.06);
  body.add(block);
  const styles = {
    plain: { color: palette.ink, background: palette.paper, border: palette.ink, size: SIZE.button },
    hot: { color: palette.paper, background: palette.nila, border: palette.ink, size: SIZE.button },
    struck: { color: palette.inkSoft, background: palette.paperDeep, border: palette.inkSoft, size: SIZE.button },
  };
  const sign = label(" ", styles.plain);
  // Low, so it never reaches over the plank behind it on screen; the label is picked too.
  const hit = hitBox(1, PLANK.h + 0.2, PLANK.d + 0.3);
  group.add(body, sign, hit);
  const shown = { text: "", look: "plain" as PlankLook };
  const life = { t: 9, hot: false };
  return {
    group,
    place: (spot: PlankSpot, plY: number) => {
      group.position.set(spot.x, 0, spot.z);
      body.scale.x = spot.w;
      hit.scale.x = spot.w + 0.2;
      sign.position.y = plY;
    },
    set: (text: string, look: PlankLook) => {
      if (text === shown.text && look === shown.look) return;
      Object.assign(shown, { text, look });
      retext(sign, text, styles[look]);
      (block.material as THREE.MeshStandardMaterial).color.set(look === "struck" ? palette.inkSoft : palette.clay);
    },
    bump: () => (life.t = 0),
    setHot: (on: boolean) => (life.hot = on),
    tick: (dt: number) => {
      life.t += dt;
      const hop = Math.sin(Math.min(life.t * 9, Math.PI)) * 0.1 * Math.exp(-life.t * 2);
      body.position.y += (hop + (life.hot ? 0.05 : 0) - body.position.y) * (1 - Math.exp(-dt * 14));
    },
  };
}

export type Plank = ReturnType<typeof makePlank>;

export function makeBoard(palette: GamePalette, maxPlanks: number) {
  const group = new THREE.Group();
  const sheet = makeBlock(1, 1, 0.12, { color: SHEET, halftone: 0.3 }, 0.04);
  const frame = makeBlock(1, 0.14, 0.3, { color: WOOD, halftone: 0.4 }, 0.04);
  const dolah = makeDolah(palette);
  const styles = [
    { color: palette.paper, size: SIZE.sub },
    { color: palette.ink, background: palette.paper, border: palette.gold, size: SIZE.big },
    { color: palette.paper, background: palette.soga, border: palette.ink, size: SIZE.title },
  ];
  const lines = map(styles, (s) => label(" ", s));
  group.add(sheet, frame, dolah, ...lines);
  const planks = map(range(maxPlanks), () => makePlank(palette));
  const holders = map(planks, (p, i) => pickable(new THREE.Group(), { plank: i }).add(p.group));
  const shown = ["", "", ""];
  const layout = { plan: null as Plan | null };

  const place = (plan: Plan, parent: THREE.Object3D) => {
    layout.plan = plan;
    group.position.set(plan.boardX, 0, plan.boardZ);
    sheet.scale.set(plan.boardW, plan.boardH, 1);
    frame.scale.x = plan.boardW + 0.1;
    lines.forEach((l, i) => {
      l.visible = i < plan.lineY.length;
      l.position.set(0, plan.lineY[i] ?? 0, 0.12);
    });
    dolah.position.set(plan.boardW / 2 + 0.45, 0, 0.3);
    parent.add(group, ...holders);
    [group, ...holders].forEach((g) => scaleText(g, plan.k));
  };

  /** Lines bottom to top: the rule or question, the label, the title. */
  const setText = (texts: string[]) =>
    texts.forEach((t, i) => {
      if (t === shown[i]) return;
      shown[i] = t;
      retext(lines[i], t, styles[i]);
    });

  /** Shows the planks of a round (spots from the plan) with their texts and looks. */
  const setPlanks = (spots: PlankSpot[], items: ({ text: string; look: PlankLook; target: Target } | null)[]) =>
    planks.forEach((p, i) => {
      const item = items[i];
      const spot = spots[i];
      holders[i].visible = !!item && !!spot;
      if (!item || !spot || !layout.plan) return;
      holders[i].userData = { pick: true, plank: i, ...item.target };
      p.place(spot, layout.plan.plY);
      p.set(item.text, item.look);
    });

  const tick = (dt: number, elapsed: number, hover: number | null) => {
    dolah.rotation.y = -0.5 + Math.sin(elapsed * 0.7) * 0.2;
    planks.forEach((p, i) => {
      p.setHot(hover === i);
      p.tick(dt);
    });
  };

  return { group, planks, holders, place, setText, setPlanks, tick };
}

export type Board = ReturnType<typeof makeBoard>;
