import * as THREE from "three";
import { find, minBy, range } from "lodash-es";
import { match, P } from "ts-pattern";
import { makeMarker, makePulseMaterial, shake } from "../engine";
import type { GameEvent, IsoStage, StagePointer } from "../engine/types";
import { RANGE } from "./combat";
import type { UiState } from "./hud";
import { type Shop, towerName } from "./shop";
import { build, callWave, refundOf, sell } from "./sim";
import type { SimState } from "./sim-types";
import type { TowersView } from "./towers-view";
import { fill } from "./rules";
import type { Labels } from "./types";

/** Pointer and keyboard: choose on the pier, build on pads, double-click a tower to sell. */

export interface InputDeps {
  stage: IsoStage;
  state: SimState;
  ui: UiState;
  shop: Shop;
  pads: THREE.Object3D[];
  towers: TowersView;
  labels: Labels;
  emit: (event: GameEvent) => void;
  changed: () => void;
}

const SELL_WINDOW = 2.5;
/** Touch slack: a tap this close (in tiles) to a pad counts as a tap on it. */
const PAD_REACH = 0.75;

export function createInput(deps: InputDeps) {
  const { stage, state, ui, shop, labels, emit } = deps;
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
    deps.changed();
    if (index === null) return;
    const spec = state.spec.towers[index];
    toast(fill(labels.toastPick, { name: towerName(spec, labels), cost: spec.cost }), "info");
  };

  const targets = () => [...deps.pads, ...shop.items.map((i) => i.group), ...deps.towers.targets()];
  const pickAt = (p: StagePointer) => stage.pick(p.clientX, p.clientY, targets())?.userData ?? null;
  /** The pad (or the tower on it) nearest to a tap that missed every model, within reach. */
  const nearPad = (p: StagePointer) => {
    const g = stage.pickGround(p.clientX, p.clientY);
    const gap = (i: number) => (g ? Math.hypot(state.spec.pads[i][0] - g.x, state.spec.pads[i][1] - g.z) : Infinity);
    const pad = minBy(range(state.spec.pads.length).filter((i) => gap(i) <= PAD_REACH), gap);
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
    deps.changed();
  };

  const onTower = (pad: number) => {
    const tower = find(state.towers, { pad });
    if (!tower) return;
    const name = towerName(tower.spec, labels);
    const armed = sellArm.pad === pad && state.time - sellArm.at < SELL_WINDOW;
    Object.assign(sellArm, armed ? { pad: -1, at: -10 } : { pad, at: state.time });
    if (!armed) return toast(fill(labels.toastSellAsk, { name, refund: refundOf(tower.spec.cost) }), "info");
    deps.towers.remove(pad);
    toast(fill(labels.toastSold, { name, refund: sell(state, pad) }), "good");
    deps.changed();
  };

  const onMove = (p: StagePointer) => {
    const data = pickAt(p);
    const pad = data?.pad ?? data?.tower;
    hover.visible = typeof pad === "number";
    ring.visible = hover.visible && (ui.pick !== null || typeof data?.tower === "number");
    if (typeof pad !== "number") return;
    const [x, z] = state.spec.pads[pad];
    hover.position.set(x, 0.12, z);
    ring.position.set(x, 0.1, z);
  };

  const onPointer = (p: StagePointer) => {
    if (p.kind === "move") return onMove(p);
    if (p.kind !== "down" || state.status !== "play") return;
    const data = pickAt(p) ?? nearPad(p);
    match(data)
      .with({ shop: P.number }, (d) => choose(d.shop === ui.pick ? null : d.shop))
      .with({ tower: P.number }, (d) => onTower(d.tower))
      .with({ pad: P.number }, (d) => onPad(d.pad))
      .otherwise(() => undefined);
  };

  const onKey = (key: string): boolean => {
    const action = match(key.toLowerCase())
      .with(P.when((k) => /^[1-9]$/.test(k) && Number(k) <= count), (k) => () => choose(Number(k) - 1))
      .with(" ", () => () => callWave(state))
      .with("f", () => () => Object.assign(ui, { fast: !ui.fast }))
      .with("p", () => () => Object.assign(ui, { paused: !ui.paused }))
      .with("escape", () => () => choose(null))
      .otherwise(() => null);
    action?.();
    deps.changed();
    return action !== null;
  };

  return { onPointer, onKey, toastStart: () => toast(fill(labels.toastStart, { n: count }), "info") };
}
