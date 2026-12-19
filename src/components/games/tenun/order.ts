import { filter, find, fromPairs, includes, map, reject, some } from "lodash-es";
import { match } from "ts-pattern";
import { identity, rel, type Rel } from "./rules";
import type { BoardSpec, Ink, OrderSpec, PegSpec, Spec, ToolCode } from "./types";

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
  readonly rel: Rel;
}

export interface Target {
  readonly rel: Rel | null;
  readonly set: string[] | null;
}

export interface OrderInfo {
  readonly index: number;
  readonly spec: OrderSpec;
  readonly boardKey: string;
  readonly board: BoardSpec;
  readonly pegs: string[];
  readonly spools: Record<string, Spool>;
  /** Spools on the rack (loadable). */
  readonly rack: string[];
  readonly tools: Tool[];
  readonly target: Target;
  readonly isClosure: boolean;
  /** The order uses a peg set A (Memangkas or Menyorot). */
  readonly isUsingA: boolean;
  /** Ids to in-world labels and to full names. */
  readonly label: (id: string) => string;
  readonly name: (id: string) => string;
}

export const parseTool = (code: ToolCode): Tool => {
  const [kind, spool] = code.split(":");
  const known = find(TOOL_KINDS, (k) => k === kind) ?? "balik";
  return spool ? { kind: known, spool } : { kind: known };
};

const spoolRel = (pegs: string[], spool: BoardSpec["spools"][number]) => (spool.identity ? identity(pegs) : rel(spool.pairs ?? []));

const pegOf = ({ pegs }: BoardSpec, id: string): PegSpec | undefined => find(pegs, { id });

export function orderInfo(spec: Spec, order: OrderSpec, index: number): OrderInfo {
  const { target, mode } = order;
  const { boards } = spec;
  const board = boards[order.board] ?? boards[Object.keys(boards)[0]];
  const pegs = map(board.pegs, "id");
  const spools = fromPairs(map(board.spools, (spool) => [spool.id, { id: spool.id, ink: spool.ink, note: spool.note, rel: spoolRel(pegs, spool) }]));
  const tools = map(order.tools, parseTool);
  return {
    index,
    spec: order,
    boardKey: order.board,
    board,
    pegs,
    spools,
    rack: order.spools ?? map(reject(board.spools, "identity"), "id"),
    tools,
    target: { rel: target.pairs ? rel(target.pairs) : null, set: target.set ?? null },
    isClosure: mode === "closure",
    isUsingA: some(tools, ({ kind }) => includes(["pangkas", "sorot"], kind)),
    label: (id) => pegOf(board, id)?.label ?? id,
    name: (id) => pegOf(board, id)?.name ?? pegOf(board, id)?.label ?? id,
  };
}

/** Glyph of a tool station (math notation), e.g. "⁻¹", "| Q", "↾A", "[A]", "∪ Id", "∖ Q". */
export const toolGlyph = ({ kind, spool }: Tool) =>
  match(kind)
    .with("balik", () => "⁻¹")
    .with("sambung", () => `| ${spool ?? ""}`)
    .with("pangkas", () => "↾A")
    .with("sorot", () => "[A]")
    .with("gabung", () => `∪ ${spool ?? ""}`)
    .with("buang", () => `∖ ${spool ?? ""}`)
    .exhaustive();

/** Pegs sorted in board order (for readable lists). */
export const inBoardOrder = ({ pegs }: OrderInfo, ids: string[]) => filter(pegs, (peg) => includes(ids, peg));
