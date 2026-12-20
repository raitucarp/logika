import { filter, sumBy } from "lodash-es";
import { EASE, shake } from "../engine";
import type { GameEvent, IsometricStage, Tweener } from "../engine";
import { starsFor } from "./rules";
import type { Scene } from "./scene";
import { contractOf, type SessionState } from "./state";
import { demandsText, fill } from "./text";
import type { Labels, Specification, ContractSpecification } from "./types";
import type { ToastTone } from "../engine/types";

export interface FlowDependencies {
  readonly stage: IsometricStage;
  readonly tween: Tweener;
  readonly specification: Specification;
  readonly labels: Labels;
  readonly scene: Scene;
  readonly state: SessionState;
  readonly emit: (gameEvent: GameEvent) => void;
  readonly refresh: () => void;
  readonly alive: () => boolean;
}

const isNotImpossible = ({ impossible }: ContractSpecification) => !impossible;

export interface FlowOutcomesContext {
  state: FlowDependencies["state"];
  hud: () => void;
  refresh: FlowDependencies["refresh"];
  tween: FlowDependencies["tween"];
  alive: FlowDependencies["alive"];
  emit: FlowDependencies["emit"];
  stage: FlowDependencies["stage"];
  toast: (text: string, tone: ToastTone) => void;
  labels: FlowDependencies["labels"];
  specification: FlowDependencies["specification"];
  scene: FlowDependencies["scene"];
}

export const createFlowOutcomes = ({
  state,
  hud,
  refresh,
  tween,
  alive,
  emit,
  stage,
  toast,
  labels,
  specification,
  scene,
}: FlowOutcomesContext) => {
  const lose = async (reason: string, wait = 0.9) => {
    if (state.isDone) return;
    state.isDone = true;
    hud();
    refresh();
    await tween.wait(wait);
    if (alive()) emit({ type: "lose", reason });
  };

  /** A mistake costs one measure of stamp ink; the level is lost when it runs out. */
  const penalize = async (why: string) => {
    Object.assign(state, { mistakes: state.mistakes + 1, checksLeft: state.checksLeft - 1 });
    shake(stage, 0.1, 0.3);
    toast(why, "bad");
    hud();
    refresh();
    if (state.checksLeft <= 0) await lose(fill(labels.loseChecks, { why }), 1.4);
  };

  const intro = () => {
    const contract = contractOf(specification, state);
    toast(fill(labels.toastIntro, { merchant: contract.merchant, demands: demandsText(labels, contract) }), "info");
  };

  /** The contract is settled: the next merchant arrives with a fresh market, or the level is won. */
  const settle = async () => {
    const hasMore = state.contract + 1 < specification.contracts.length;
    await tween.wait(hasMore ? 1.9 : 0.8);
    if (!alive()) return;
    if (hasMore) {
      const next = specification.contracts[state.contract + 1];
      Object.assign(state, {
        contract: state.contract + 1,
        laid: [...(next.start ?? [])],
        history: [],
        stamps: {},
        reasons: {},
        from: null,
        isBusy: false,
      });
      scene.merchant.figure.scale.setScalar(0.01);
      void tween.to(scene.merchant.figure.scale, { x: 1, y: 1, z: 1 }, 0.4, EASE.outBack);
      hud();
      refresh();
      intro();
      return;
    }
    state.isDone = true;
    const stars = starsFor(state.mistakes, state.isThrifty);
    const parent = sumBy(filter(specification.contracts, isNotImpossible), "targetRibbons");
    emit({
      type: "win",
      stars,
      note: fill(labels.winNote, { mistakes: state.mistakes, laid: state.laidTotal, par: parent }),
    });
  };

  return { lose, penalize, intro, settle };
};
