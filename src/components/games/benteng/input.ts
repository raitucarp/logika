import * as THREE from "three";
import { constant, find, minBy, range } from "lodash-es";
import { match, P } from "ts-pattern";
import { makeMarker, makePulseMaterial, shake } from "../engine";
import type { GameEvent, IsometricStage, StagePointer, ToastTone } from "../engine/types";
import { RANGE } from "./combat";
import type { UiState } from "./hud";
import { towerName } from "./tower-name";
import { type Shop } from "./shop-types";
import { callWave } from "./simulation";
import { build, refundOf, sell } from "./trade";
import type { SimulationState } from "./simulation-types";
import type { TowersView } from "./towers-view";
import { fill } from "./rules";
import type { Labels } from "./types";
import { PAD_REACH, readGroup, SELL_WINDOW } from "./input-helpers";
import type { PadTarget, ShopTarget, TowerTarget } from "./input-types";

/** Pointer and keyboard: choose on the pier, build on pads, double-click a tower to sell. */

export interface InputDependencies {
  readonly stage: IsometricStage;
  readonly state: SimulationState;
  readonly ui: UiState;
  readonly shop: Shop;
  readonly pads: THREE.Object3D[];
  readonly towers: TowersView;
  readonly labels: Labels;
  readonly emit: (event: GameEvent) => void;
  readonly changed: () => void;
}

export function createInput(dependencies: InputDependencies) {
  const { stage, state, ui, shop, labels, emit, changed, pads } = dependencies;
  const toast = (text: string, tone: ToastTone) => emit({ type: "toast", text, tone });
  const hover = makeMarker(stage.palette.gold, 0.5);
  const ring = new THREE.Mesh(new THREE.RingGeometry(RANGE - 0.05, RANGE, 64), makePulseMaterial(stage.palette.nila));
  ring.rotation.x = -Math.PI / 2;
  stage.root.add(hover, ring);
  hover.visible = ring.visible = false;
  const sellArm = { pad: -1, at: -10 };
  const count = state.specification.towers.length;

  const choose = (index: number | null) => {
    ui.pick = index;
    shop.select(index);
    changed();
    if (index === null) return;
    const specification = state.specification.towers[index];
    toast(fill(labels.toastPick, { name: towerName(specification, labels), cost: specification.cost }), "info");
  };

  const targets = () => [...pads, ...shop.items.map(readGroup), ...dependencies.towers.targets()];
  const pickAt = ({ clientX, clientY }: StagePointer) => stage.pick(clientX, clientY, targets())?.userData ?? null;
  /** The pad (or the tower on it) nearest to a tap that missed every model, within reach. */
  const nearPad = ({ clientX, clientY }: StagePointer) => {
    const point = stage.pickGround(clientX, clientY);
    const gap = (index: number) =>
      point
        ? Math.hypot(state.specification.pads[index][0] - point.x, state.specification.pads[index][1] - point.z)
        : Infinity;
    const isGapBelowPadReach = (index: number) => gap(index) <= PAD_REACH;
    const pad = minBy(range(state.specification.pads.length).filter(isGapBelowPadReach), gap);
    if (pad === undefined) return null;
    return find(state.towers, { pad }) ? { tower: pad } : { pad };
  };

  const onPad = (pad: number) => {
    if (ui.pick === null) return toast(fill(labels.toastNoPick, { n: count }), "info");
    const specification = state.specification.towers[ui.pick];
    const whenBuilt = () => {
      const tower = find(state.towers, { pad });
      if (tower) dependencies.towers.add(tower);
    };
    const whenPoor = () => {
      shake(stage, 0.06, 0.2);
      toast(fill(labels.toastPoor, { name: towerName(specification, labels), cost: specification.cost }), "bad");
    };
    const whenOccupied = () => toast(labels.toastOccupied, "info");
    match(build(state, ui.pick, pad))
      .with("built", whenBuilt)
      .with("poor", whenPoor)
      .with("occupied", whenOccupied)
      .exhaustive();
    changed();
  };

  const onTower = (pad: number) => {
    const tower = find(state.towers, { pad });
    if (!tower) return;
    const name = towerName(tower.specification, labels);
    const isArmed = sellArm.pad === pad && state.time - sellArm.at < SELL_WINDOW;
    Object.assign(sellArm, isArmed ? { pad: -1, at: -10 } : { pad, at: state.time });
    if (!isArmed) return toast(fill(labels.toastSellAsk, { name, refund: refundOf(tower.specification.cost) }), "info");
    dependencies.towers.remove(pad);
    toast(fill(labels.toastSold, { name, refund: sell(state, pad) }), "good");
    changed();
  };

  const onMove = (pointer: StagePointer) => {
    const data = pickAt(pointer);
    const pad = data?.pad ?? data?.tower;
    hover.visible = typeof pad === "number";
    ring.visible = hover.visible && (ui.pick !== null || typeof data?.tower === "number");
    if (typeof pad !== "number") return;
    const [x, z] = state.specification.pads[pad];
    hover.position.set(x, 0.12, z);
    ring.position.set(x, 0.1, z);
  };

  const onPointer = (pointer: StagePointer) => {
    const { kind } = pointer;
    if (kind === "move") return onMove(pointer);
    if (kind !== "down" || state.status !== "play") return;
    const data = pickAt(pointer) ?? nearPad(pointer);
    const whenWithShop = ({ shop }: ShopTarget) => choose(shop === ui.pick ? null : shop);
    const whenWithTower = ({ tower }: TowerTarget) => onTower(tower);
    const whenWithPad = ({ pad }: PadTarget) => onPad(pad);
    match(data)
      .with({ shop: P.number }, whenWithShop)
      .with({ tower: P.number }, whenWithTower)
      .with({ pad: P.number }, whenWithPad)
      .otherwise(constant(undefined));
  };

  const onKey = (key: string): boolean => {
    const isShopDigit = (pressedKey: string) => /^[1-9]$/.test(pressedKey) && Number(pressedKey) <= count;
    const whenShopDigit = (digitKey: string) => () => choose(Number(digitKey) - 1);
    const whenSpace = () => () => callWave(state);
    const whenSpeedKey = () => () => Object.assign(ui, { isFast: !ui.isFast });
    const whenPauseKey = () => () => Object.assign(ui, { isPaused: !ui.isPaused });
    const whenEscape = () => () => choose(null);
    const action = match(key.toLowerCase())
      .with(P.when(isShopDigit), whenShopDigit)
      .with(" ", whenSpace)
      .with("f", whenSpeedKey)
      .with("p", whenPauseKey)
      .with("escape", whenEscape)
      .otherwise(constant(null));
    action?.();
    changed();
    return action !== null;
  };

  return { onPointer, onKey, toastStart: () => toast(fill(labels.toastStart, { n: count }), "info") };
}
