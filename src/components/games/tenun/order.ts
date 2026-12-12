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
  kind: ToolKind;
  /** Second spool of a binary tool (sambung, gabung, buang). */
  spool?: string;
}

export interface Spool {
  id: string;
  ink: Ink;
  note: string;
  rel: Rel;
}

export interface Target {
  rel: Rel | null;
  set: string[] | null;
}

export interface OrderInfo {
  index: number;
  spec: OrderSpec;
  boardKey: string;
  board: BoardSpec;
  pegs: string[];
  spools: Record<string, Spool>;
  /** Spools on the rack (loadable). */
  rack: string[];
  tools: Tool[];
  target: Target;
  closure: boolean;
  /** The order uses a peg set A (Memangkas or Menyorot). */
  usesA: boolean;
  /** Ids to in-world labels and to full names. */
  label: (id: string) => string;
  name: (id: string) => string;
}

export const parseTool = (code: ToolCode): Tool => {
  const [kind, spool] = code.split(":");
  const known = find(TOOL_KINDS, (k) => k === kind) ?? "balik";
  return spool ? { kind: known, spool } : { kind: known };
};

const spoolRel = (pegs: string[], s: BoardSpec["spools"][number]) => (s.identity ? identity(pegs) : rel(s.pairs ?? []));

const pegOf = (board: BoardSpec, id: string): PegSpec | undefined => find(board.pegs, { id });

export function orderInfo(spec: Spec, o: OrderSpec, index: number): OrderInfo {
  const board = spec.boards[o.board] ?? spec.boards[Object.keys(spec.boards)[0]];
  const pegs = map(board.pegs, "id");
  const spools = fromPairs(map(board.spools, (s) => [s.id, { id: s.id, ink: s.ink, note: s.note, rel: spoolRel(pegs, s) }]));
  const tools = map(o.tools, parseTool);
  return {
    index,
    spec: o,
    boardKey: o.board,
    board,
    pegs,
    spools,
    rack: o.spools ?? map(reject(board.spools, "identity"), "id"),
    tools,
    target: { rel: o.target.pairs ? rel(o.target.pairs) : null, set: o.target.set ?? null },
    closure: o.mode === "closure",
    usesA: some(tools, (t) => includes(["pangkas", "sorot"], t.kind)),
    label: (id) => pegOf(board, id)?.label ?? id,
    name: (id) => pegOf(board, id)?.name ?? pegOf(board, id)?.label ?? id,
  };
}

/** Glyph of a tool station (math notation), e.g. "⁻¹", "| Q", "↾A", "[A]", "∪ Id", "∖ Q". */
export const toolGlyph = (t: Tool) =>
  match(t.kind)
    .with("balik", () => "⁻¹")
    .with("sambung", () => `| ${t.spool ?? ""}`)
    .with("pangkas", () => "↾A")
    .with("sorot", () => "[A]")
    .with("gabung", () => `∪ ${t.spool ?? ""}`)
    .with("buang", () => `∖ ${t.spool ?? ""}`)
    .exhaustive();

/** Pegs sorted in board order (for readable lists). */
export const inBoardOrder = (info: OrderInfo, ids: string[]) => filter(info.pegs, (p) => includes(ids, p));
