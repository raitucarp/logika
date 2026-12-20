import { constant, filter, find, fromPairs, includes, map, reject, some } from "lodash-es";
import { match } from "ts-pattern";
import { identity, otherRelation, type Relation } from "./rules";
import type {
  BoardSpecification,
  Ink,
  OrderSpecification,
  PegSpecification,
  Specification,
  ToolCode,
  SpoolSpecification,
} from "./types";

interface CreateSpoolResult {
  id: string;
  ink: Ink;
  note: string;
  relation: Relation;
}

/**
 * Everything derived once per order: its board, the spools with their
 * relations, the parsed tool stations, and the target as a relation or a set.
 */

export const TOOL_KINDS = ["balik", "sambung", "pangkas", "sorot", "gabung", "buang"] as const;
export type ToolKind = (typeof TOOL_KINDS)[number];

export interface Tool {
  readonly kind: ToolKind;
  /** Second spool of a binary tool (sambung, gabung, buang). */
  readonly spool?: string;
}

export interface Spool {
  readonly id: string;
  readonly ink: Ink;
  readonly note: string;
  readonly relation: Relation;
}

export interface Target {
  readonly relation: Relation | null;
  readonly set: string[] | null;
}

export interface OrderInformation {
  readonly index: number;
  readonly specification: OrderSpecification;
  readonly boardKey: string;
  readonly board: BoardSpecification;
  readonly pegs: string[];
  readonly spools: Record<string, Spool>;
  /** Spools on the rack (loadable). */
  readonly rack: string[];
  readonly tools: Tool[];
  readonly target: Target;
  readonly isClosure: boolean;
  /** The order uses a peg set A (Memangkas or Menyorot). */
  readonly isUsingMarkedSet: boolean;
  /** Ids to in-world labels and to full names. */
  readonly label: (id: string) => string;
  readonly name: (id: string) => string;
}

export const parseTool = (code: ToolCode): Tool => {
  const [kind, spool] = code.split(":");
  const isToolKindOfKind = (toolKind: ToolKind) => toolKind === kind;
  const known = find(TOOL_KINDS, isToolKindOfKind) ?? "balik";
  return spool ? { kind: known, spool } : { kind: known };
};

const spoolRelation = (pegs: string[], spool: BoardSpecification["spools"][number]) =>
  spool.identity ? identity(pegs) : otherRelation(spool.pairs ?? []);

const pegOf = ({ pegs }: BoardSpecification, id: string): PegSpecification | undefined => find(pegs, { id });

const isMarkedSetTool = ({ kind }: Tool) => includes(["pangkas", "sorot"], kind);

export function orderInformation(
  specification: Specification,
  order: OrderSpecification,
  index: number
): OrderInformation {
  const { target, mode } = order;
  const { boards } = specification;
  const board = boards[order.board] ?? boards[Object.keys(boards)[0]];
  const pegs = map(board.pegs, "id");
  const createSpool = (spool: SpoolSpecification): [string, CreateSpoolResult] => [
    spool.id,
    { id: spool.id, ink: spool.ink, note: spool.note, relation: spoolRelation(pegs, spool) },
  ];
  const spools = fromPairs(map(board.spools, createSpool));
  const tools = map(order.tools, parseTool);
  return {
    index,
    specification: order,
    boardKey: order.board,
    board,
    pegs,
    spools,
    rack: order.spools ?? map(reject(board.spools, "identity"), "id"),
    tools,
    target: { relation: target.pairs ? otherRelation(target.pairs) : null, set: target.set ?? null },
    isClosure: mode === "closure",
    isUsingMarkedSet: some(tools, isMarkedSetTool),
    label: (id) => pegOf(board, id)?.label ?? id,
    name: (id) => pegOf(board, id)?.name ?? pegOf(board, id)?.label ?? id,
  };
}

/** Glyph of a tool station (math notation), e.g. "⁻¹", "| Q", "↾A", "[A]", "∪ Id", "∖ Q". */
export const toolGlyph = ({ kind, spool }: Tool) =>
  match(kind)
    .with("balik", constant("⁻¹"))
    .with("sambung", constant(`| ${spool ?? ""}`))
    .with("pangkas", constant("↾A"))
    .with("sorot", constant("[A]"))
    .with("gabung", constant(`∪ ${spool ?? ""}`))
    .with("buang", constant(`∖ ${spool ?? ""}`))
    .exhaustive();

/** Pegs sorted in board order (for readable lists). */
export const inBoardOrder = ({ pegs }: OrderInformation, ids: string[]) => {
  const isInIds = (peg: string) => includes(ids, peg);
  return filter(pegs, isInIds);
};
