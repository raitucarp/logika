import { reject } from "lodash-es";
import { match } from "ts-pattern";
import { shake } from "../engine";
import type { GameEvent, IsometricStage } from "../engine";
import { hasEdge, isBanned, isFixed, sameEdge } from "./edges";
import { type SessionState } from "./state";
import { arrow, fill } from "./text";
import type { View } from "./view";
import type { Edge, Labels, Specification } from "./types";
import type { ToastTone } from "../engine/types";
import type { ContractSpecification } from "./types";

export interface ControllerDependencies {
  readonly stage: IsometricStage;
  readonly specification: Specification;
  readonly labels: Labels;
  readonly state: SessionState;
  readonly view: View;
  readonly emit: (gameEvent: GameEvent) => void;
  readonly flow: { readonly check: () => unknown; readonly reject: () => unknown };
}

const whenEdgeFixed = () => "fixed" as const;

const whenOn = () => "remove" as const;

const whenEdgeBanned = () => "banned" as const;

const whenRibbonsFull = () => "full" as const;

const otherwiseOutcome = () => "add" as const;

export interface RibbonToggleContext {
  contract: () => ContractSpecification;
  state: ControllerDependencies["state"];
  toast: (text: string, tone?: ToastTone) => void;
  labels: ControllerDependencies["labels"];
  stage: ControllerDependencies["stage"];
  changed: () => void;
}

export const createRibbonToggle = ({ contract, state, toast, labels, stage, changed }: RibbonToggleContext) => {
  const variables = (edge: Edge) => ({
    e: arrow(edge),
    x: edge[0],
    y: edge[1],
    left: contract().budget - state.laid.length,
  });

  const toggle = (edge: Edge) => {
    const contractSpecification = contract();
    const isOn = hasEdge(state.laid, edge);
    const outcome = match({
      isFixed: isFixed(contractSpecification, edge),
      isOn,
      isBanned: isBanned(contractSpecification, edge),
      isFull: state.laid.length >= contractSpecification.budget,
    })
      .with({ isFixed: true }, whenEdgeFixed)
      .with({ isOn: true }, whenOn)
      .with({ isBanned: true }, whenEdgeBanned)
      .with({ isFull: true }, whenRibbonsFull)
      .otherwise(otherwiseOutcome);
    const whenFixedToast = () => toast(fill(labels.toastFixed, variables(edge)));
    const whenBannedToast = () => toast(fill(labels.toastBanned, variables(edge)), "bad");
    const whenFullToast = () => {
      shake(stage, 0.06, 0.25);
      toast(fill(labels.toastNoRibbon, variables(edge)), "bad");
    };
    const whenRemove = () => {
      const isToggledEdge = (candidateEdge: Edge) => sameEdge(candidateEdge, edge);
      Object.assign(state, { laid: reject(state.laid, isToggledEdge), history: reject(state.history, isToggledEdge) });
      toast(fill(labels.toastRemove, variables(edge)));
    };
    const whenAdd = () => {
      Object.assign(state, { laid: [...state.laid, edge], history: [...state.history, edge] });
      toast(fill(edge[0] === edge[1] ? labels.toastAddLoop : labels.toastAdd, variables(edge)), "good");
    };
    match(outcome)
      .with("fixed", whenFixedToast)
      .with("banned", whenBannedToast)
      .with("full", whenFullToast)
      .with("remove", whenRemove)
      .with("add", whenAdd)
      .exhaustive();
    if (outcome === "add" || outcome === "remove") changed();
  };

  return { toggle };
};
