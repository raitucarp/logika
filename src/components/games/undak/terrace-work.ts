import * as THREE from "three";
import { includes, map } from "lodash-es";
import { burst, floatText } from "../engine";
import { heightOf, need } from "./rules";
import { unadded, unburned, type RoundInformation } from "./round";
import { fill } from "./text-fill";
import type { StoneView } from "./stones";
import type { ToastTone } from "../engine/types";
import type { FlowDependencies } from "./flow";

export interface TerraceWorkContext {
  currentRound: () => RoundInformation;
  state: FlowDependencies["state"];
  stage: FlowDependencies["stage"];
  at: (node: THREE.Object3D, y: number) => THREE.Vector3;
  palette: FlowDependencies["stage"]["palette"];
  scene: FlowDependencies["scene"];
  labels: FlowDependencies["labels"];
  toast: (text: string, tone: ToastTone) => void;
  settle: () => Promise<void>;
  synchronize: () => void;
  penalize: (why: string) => void;
}

export const createTerraceWork = ({
  currentRound,
  state,
  stage,
  at,
  palette,
  scene,
  labels,
  toast,
  settle,
  synchronize,
  penalize,
}: TerraceWorkContext) => {
  /** Every stone stands: count the terraces, then carve diagonals (close rounds) or settle. */
  const finishBuild = () => {
    const round = currentRound();
    const height = heightOf(state.placed);
    const isLow = round.par !== null && height <= round.par;
    Object.assign(state, { built: state.built + 1, low: state.low + (isLow ? 1 : 0), held: null });
    const burstOverStone = ({ group }: StoneView) => burst(stage, at(group, group.position.y + 1), palette.gold, 8);
    scene.layer.stones.forEach(burstOverStone);
    const verdict = fill(isLow ? labels.roundLow : labels.roundTall, { h: height, par: round.par ?? height });
    if (round.specification.ledger !== "close") {
      toast(verdict, isLow ? "good" : "info");
      return void settle();
    }
    state.phase = "close";
    toast(`${verdict} ${labels.closeIntro}`, "info");
    synchronize();
  };

  const gong = () => {
    const round = currentRound();
    if (state.isBusy || state.isDone) return;
    if (state.phase !== "build") return toast(state.phase === "strip" ? labels.needStrip : labels.needClose, "info");
    scene.gong.strike();
    if (!round.isImpossible) return penalize(fill(labels.gongWrong, { hint: round.specification.hint ?? "" }));
    floatText(stage, at(scene.gong.group, 2.2), labels.floatGong, palette.soga);
    burst(stage, at(scene.gong.group, 1.2), palette.soga, 18);
    toast(fill(labels.gongRight, { why: round.specification.why ?? "" }), "good");
    void settle();
  };

  /** Strip rounds: a diagonal slip burns (R ∖ Id); any other slip must stay. */
  const burn = (index: number) => {
    const round = currentRound();
    const slip = round.slips[index];
    if (!slip || state.isBusy || state.isDone || includes(state.burned, index)) return;
    const [x, y] = map(slip.pair, round.label);
    if (slip.kind !== "diag") return penalize(fill(labels.burnWrong, { x, y }));
    state.burned = [...state.burned, index];
    const isDone = unburned(round, state.burned).length === 0;
    if (isDone) state.phase = "build";
    toast(isDone ? labels.stripDone : fill(labels.burnOk, { x }), "good");
    synchronize();
  };

  /** Close rounds: a diagonal slip is carved in (R ∪ Id); a decoy breaks the order. */
  const carve = (index: number) => {
    const round = currentRound();
    const slip = round.basket[index];
    if (!slip || state.isBusy || state.isDone || includes(state.added, index)) return;
    const [x, y] = map(slip.pair, round.label);
    if (slip.kind !== "diag")
      return penalize(
        fill(need(round.order, slip.pair[0], slip.pair[1]) === "above" ? labels.addReverse : labels.addFree, { x, y })
      );
    state.added = [...state.added, index];
    if (unadded(round, state.added).length > 0) {
      toast(fill(labels.addOk, { x }), "good");
      return synchronize();
    }
    toast(labels.closeDone, "good");
    floatText(stage, at(scene.lontar.title, scene.lontar.title.position.y + 0.3), labels.floatOk, palette.nila);
    void settle();
  };

  return { finishBuild, gong, burn, carve };
};
