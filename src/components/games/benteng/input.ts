import * as THREE from "three";
import { find, minBy, range } from "lodash-es";
import { match, P } from "ts-pattern";
import { makeMarker, makePulseMaterial, shake } from "../engine";
import type { GameEvent, IsoStage, StagePointer } from "../engine/types";
import { RANGE } from "./combat";
import type { UiState } from "./hud";
import { type Shop, towerName } from "./shop";
import { callWave } from "./sim";
import { build, refundOf, sell } from "./trade";
import type { SimState } from "./sim-types";
import type { TowersView } from "./towers-view";
import { fill } from "./rules";
import type { Labels } from "./types";

/** Pointer and keyboard: choose on the pier, build on pads, double-click a tower to sell. */

export interface InputDeps {
  readonly stage: IsoStage;
  readonly state: SimState;
  readonly ui: UiState;
  readonly shop: Shop;
  readonly pads: THREE.Object3D[];
  readonly towers: TowersView;
  readonly labels: Labels;
  readonly emit: (event: GameEvent) => void;
  readonly changed: () => void;
}

const SELL_WINDOW = 2.5;
/** Touch slack: a tap this close (in tiles) to a pad counts as a tap on it. */
const PAD_REACH = 0.75;

export function createInput(deps: InputDeps) {
  const { stage, state, ui, shop, labels, emit, changed, pads } = deps;
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });
  const hover = makeMarker(stage.palette.gold, 0.5);
  const ring = new THREE.Mesh(new THREE.RingGeometry(RANGE - 0.05, RANGE, 64), makePulseMaterial(stage.palette.nila));
  ring.rotation.x = -Math.PI / 2;
  stage.root.add(hover, ring);
  hover.visible = ring.visible = false;
  const sellArm = { pad: -1, at: -10 };
  const count = state.spec.towers.length;

  const choose = (index: number | null) => {
    ui.pick = index;
    shop.select(index);
    changed();
    if (index === null) return;
    const spec = state.spec.towers[index];
    toast(fill(labels.toastPick, { name: towerName(spec, labels), cost: spec.cost }), "info");
  };

  const targets = () => [...pads, ...shop.items.map(({ group }) => group), ...deps.towers.targets()];
  const pickAt = ({ clientX, clientY }: StagePointer) => stage.pick(clientX, clientY, targets())?.userData ?? null;
  /** The pad (or the tower on it) nearest to a tap that missed every model, within reach. */
  const nearPad = ({ clientX, clientY }: StagePointer) => {
    const point = stage.pickGround(clientX, clientY);
    const gap = (index: number) => (point ? Math.hypot(state.spec.pads[index][0] - point.x, state.spec.pads[index][1] - point.z) : Infinity);
    const pad = minBy(range(state.spec.pads.length).filter((index) => gap(index) <= PAD_REACH), gap);
    if (pad === undefined) return null;
    return find(state.towers, { pad }) ? { tower: pad } : { pad };
  };

  const onPad = (pad: number) => {
    if (ui.pick === null) return toast(fill(labels.toastNoPick, { n: count }), "info");
    const spec = state.spec.towers[ui.pick];
    match(build(state, ui.pick, pad))
      .with("built", () => {
        const tower = find(state.towers, { pad });
        if (tower) deps.towers.add(tower);
      })
      .with("poor", () => {
        shake(stage, 0.06, 0.2);
        toast(fill(labels.toastPoor, { name: towerName(spec, labels), cost: spec.cost }), "bad");
      })
      .with("occupied", () => toast(labels.toastOccupied, "info"))
      .exhaustive();
    changed();
  };

  const onTower = (pad: number) => {
    const tower = find(state.towers, { pad });
    if (!tower) return;
    const name = towerName(tower.spec, labels);
    const isArmed = sellArm.pad === pad && state.time - sellArm.at < SELL_WINDOW;
    Object.assign(sellArm, isArmed ? { pad: -1, at: -10 } : { pad, at: state.time });
    if (!isArmed) return toast(fill(labels.toastSellAsk, { name, refund: refundOf(tower.spec.cost) }), "info");
    deps.towers.remove(pad);
    toast(fill(labels.toastSold, { name, refund: sell(state, pad) }), "good");
    changed();
  };

  const onMove = (pointer: StagePointer) => {
    const data = pickAt(pointer);
    const pad = data?.pad ?? data?.tower;
    hover.visible = typeof pad === "number";
    ring.visible = hover.visible && (ui.pick !== null || typeof data?.tower === "number");
    if (typeof pad !== "number") return;
    const [x, z] = state.spec.pads[pad];
    hover.position.set(x, 0.12, z);
    ring.position.set(x, 0.1, z);
  };

  const onPointer = (pointer: StagePointer) => {
    const { kind } = pointer;
    if (kind === "move") return onMove(pointer);
    if (kind !== "down" || state.status !== "play") return;
    const data = pickAt(pointer) ?? nearPad(pointer);
    match(data)
      .with({ shop: P.number }, ({ shop }) => choose(shop === ui.pick ? null : shop))
      .with({ tower: P.number }, ({ tower }) => onTower(tower))
      .with({ pad: P.number }, ({ pad }) => onPad(pad))
      .otherwise(() => undefined);
  };

  const onKey = (key: string): boolean => {
    const action = match(key.toLowerCase())
      .with(P.when((pressedKey) => /^[1-9]$/.test(pressedKey) && Number(pressedKey) <= count), (k) => () => choose(Number(k) - 1))
      .with(" ", () => () => callWave(state))
      .with("f", () => () => Object.assign(ui, { isFast: !ui.isFast }))
      .with("p", () => () => Object.assign(ui, { isPaused: !ui.isPaused }))
      .with("escape", () => () => choose(null))
      .otherwise(() => null);
    action?.();
    changed();
    return action !== null;
  };

  return { onPointer, onKey, toastStart: () => toast(fill(labels.toastStart, { n: count }), "info") };
}
