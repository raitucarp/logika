import * as THREE from "three";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { makeCargo } from "./cargo";
import { DECK, SIZE, type Plan } from "./plan";
import { hitBox, label, retext } from "./sprites";
import type { BankId } from "./types";
import { addAll } from "@/lib/three-add";

/**
 * One bank's row: a rumah rakit (Ilir's builder floats it on wooden beams,
 * Ulu's on bamboo; a plank deck, a house with a gable roof, the load on its
 * front deck) with its record above it, a side
 * line to the right, and the goal sign on a jetty post to the left. The raft
 * bobs with the river; it hops when a lever moves it and wobbles when it
 * refuses one.
 */

const WOOD = "#9a6b43";
const LOG = "#c8b06a";

function house(roof: string, hasBeams: boolean, palette: GamePalette) {
  const group = new THREE.Group();
  const createLog = (z: number) => {
    const geometry = hasBeams
      ? new THREE.BoxGeometry(DECK.width + 0.1, 0.18, 0.22)
      : new THREE.CylinderGeometry(0.1, 0.1, DECK.width + 0.1, 10);
    const log = shadowed(new THREE.Mesh(geometry, makeRisoMaterial({ color: hasBeams ? WOOD : LOG, halftone: 0.4 })));
    if (!hasBeams) log.rotation.z = Math.PI / 2;
    log.position.set(0, 0.02, z);
    return log;
  };
  const logs = [-0.4, 0, 0.4].map(createLog);
  const deck = makeBlock(DECK.width, 0.08, DECK.depth, { color: WOOD, halftone: 0.35 }, 0.04);
  deck.position.y = 0.1;
  const walls = makeBlock(1.0, 0.42, 0.5, { color: palette.paperDeep, halftone: 0.3 }, 0.03);
  walls.position.set(0, 0.2, -0.28);
  const prism = new THREE.CylinderGeometry(0.34, 0.34, 1.12, 3);
  prism.rotateY(Math.PI / 2);
  prism.rotateZ(Math.PI / 2);
  const top = shadowed(new THREE.Mesh(prism, makeRisoMaterial({ color: roof, halftone: 0.45 })));
  top.scale.set(1, 1, 0.8);
  top.position.set(0, 0.79, -0.28);
  return addAll(group, ...logs, deck, walls, top);
}

type SwapKey = "record" | "side" | "goal";

export function makeBankRow(bank: BankId, plan: Plan, palette: GamePalette) {
  const { soga, nila, ink, paper, inkSoft, gold, sage } = palette;
  const { ilirZ, uluZ, labelY, isStacked } = plan;
  const tone = bank === "ilir" ? soga : nila;
  const z = bank === "ilir" ? ilirZ : uluZ;
  const row = new THREE.Group();
  row.position.set(0, 0, z);
  const raft = pickable(new THREE.Group(), { raft: bank });
  const cargo = makeCargo();
  addAll(raft, house(tone, bank === "ilir", palette), cargo.group, hitBox(DECK.width + 0.2, 1.1, DECK.depth + 0.2));

  const style = { color: ink, background: paper, border: tone, size: SIZE.label };
  const record = label("·", style);
  record.position.set(0, labelY, 0);
  const sideStyle = { color: ink, background: paper, border: inkSoft, size: SIZE.side };
  const side = label("·", sideStyle);
  side.position.set(plan.side.x, plan.side.y, plan.side.z);
  side.visible = false;
  const goalStyle = { color: ink, background: paper, border: gold, size: SIZE.side };
  const goal = label("·", goalStyle);
  goal.position.set(plan.goal.x, plan.goal.y, plan.goal.z);
  const post = isStacked ? null : makeBlock(0.18, 0.5, 0.18, { color: WOOD, halftone: 0.4 }, 0.03);
  post?.position.set(plan.goal.x, -0.2, 0);
  const scaleBankLabel = ({ scale }: THREE.Sprite) => scale.multiplyScalar(plan.textScale);
  [record, side, goal].forEach(scaleBankLabel);
  const storeTextScale = ({ userData }: THREE.Sprite) => (userData.k = plan.textScale);
  [record, side, goal].forEach(storeTextScale);
  addAll(row, raft, post, record, side, goal);

  const life = { hop: 9, wobble: 9, texts: { record: "", side: "", goal: "" } };
  const swap = (key: SwapKey, sprite: THREE.Sprite, text: string, options: typeof style) => {
    if (life.texts[key] === text) return;
    life.texts[key] = text;
    retext(sprite, text, options);
  };

  return {
    bank,
    row,
    raft,
    cargo,
    setRecord: (text: string) => swap("record", record, text, style),
    setSide: (text: string | null) => {
      side.visible = !!text;
      if (text) swap("side", side, text, sideStyle);
    },
    setGoal: (text: string, isDone: boolean) =>
      swap("goal", goal, text, { ...goalStyle, border: isDone ? sage : gold }),
    hop: () => (life.hop = 0),
    wobble: () => (life.wobble = 0),
    tick: (deltaSeconds: number, elapsed: number) => {
      life.hop += deltaSeconds;
      life.wobble += deltaSeconds;
      const hop = life.hop < 0.45 ? Math.sin((life.hop / 0.45) * Math.PI) * 0.18 : 0;
      raft.position.y = Math.sin(elapsed * 1.6) * 0.03 + hop;
      raft.rotation.z =
        life.wobble < 0.7
          ? Math.sin(life.wobble * 26) * 0.08 * (1 - life.wobble / 0.7)
          : Math.sin(elapsed * 1.6 + 0.5) * 0.015;
      cargo.tick(deltaSeconds);
    },
  };
}

export type BankRow = ReturnType<typeof makeBankRow>;
