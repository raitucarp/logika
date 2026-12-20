import { constant, drop, filter, some, take, times } from "lodash-es";
import { match } from "ts-pattern";
import { relationOf } from "./relation";
import { type Houses } from "./rules";
import type { Specification } from "./types";
import type { SessionState } from "./session-types";

export const isAudit = ({ proposals }: Specification) => !!proposals?.length;

/** Houses and gate of one proposed grouping (villagers left out of every house wait at the gate). */
export function proposalState(specification: Specification, index: number) {
  const { proposals, plots, villagers } = specification;
  const proposal = proposals?.[index];
  const createHouse = (plot: number) => (proposal?.houses[plot] ? [...proposal.houses[plot]] : null);
  const houses: Houses = times(plots, createHouse);
  const isLeftAtGate = (id: string) => {
    const isInHouse = (house: string[]) => house.includes(id);
    return !some(proposal?.houses ?? [], isInHouse);
  };
  const gate = filter(villagers, isLeftAtGate);
  return { houses, gate, pending: [] };
}

const whenAuditSpecification = () => "audit" as const;
const whenHasDeclare = () => "declare" as const;
const otherwisePhase = () => "place" as const;

export function createState(specification: Specification): SessionState {
  const { villagers, declare, plots, arrive } = specification;
  const queue = specification.queue ?? villagers.length;
  const isAuditSpecification = () => isAudit(specification);
  const base: SessionState = {
    phase: match(specification)
      .when(isAuditSpecification, whenAuditSpecification)
      .when(constant(declare), whenHasDeclare)
      .otherwise(otherwisePhase),
    houses: times(plots, constant(null)),
    gate: take(villagers, queue),
    pending: drop(villagers, queue),
    struck: [],
    placed: 0,
    roofs: specification.roofs,
    labor: specification.labor,
    moves: 0,
    chances: specification.chances,
    mistakes: 0,
    proposal: 0,
    selected: null,
    hover: null,
    hoverKey: "",
    why: new Map(),
    told: new Set(),
    time: specification.time ?? null,
    arriveIn: arrive ?? 0,
    isBusy: false,
    isDone: false,
  };
  return isAudit(specification) ? { ...base, ...proposalState(specification, 0) } : base;
}

export const relationNow = (specification: Specification, { placed, struck }: SessionState) =>
  relationOf(specification, placed, struck);
