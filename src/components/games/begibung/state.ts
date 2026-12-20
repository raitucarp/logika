import { compact, constant, findIndex, map, some } from "lodash-es";
import { match } from "ts-pattern";
import type { HudItem } from "../engine";
import type { ButtonId } from "./panel-plan";
import type { KeyId } from "./panel-plan-rows";
import type { End } from "./rules";
import type { Link } from "./links";
import type { Probe } from "./sets";
import type { Labels, Specification, Step, Row, Pair } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/** What a pointer (or the keyboard) can point at. */
export interface Target {
  readonly item?: End;
  readonly button?: ButtonId;
  readonly key?: KeyId;
  readonly card?: number;
}

/** Items lit after a move ("row:id" keys), good or bad. */
export interface Flash {
  readonly keys: string[];
  readonly tone: "good" | "bad";
}

/** What the far slots of an endless step show: a position and what the rule says there. */
export interface Far {
  readonly side: "top" | "bottom";
  readonly position: number;
  /** Null while a check waits for the player's answer. */
  readonly probe: Probe | null;
}

export interface SessionState {
  step: number;
  links: Link[];
  /** Links of the steps already done (a later step may carry them). */
  history: Link[];
  selected: End | null;
  isFlipped: boolean;
  /** Three rows: the boards are joined and the straight links are drawn. */
  chained: boolean;
  /** Index of Baiq Nur's question after serving (null: none yet). */
  asking: number | null;
  card: number | null;
  crossed: number[];
  /** Index of the check being answered (null: still choosing). */
  checking: number | null;
  buffer: string;
  far: Far | null;
  hover: Target | null;
  flash: Flash | null;
  patience: number;
  mistakes: number;
  yielded: number;
  resisted: number;
  broken: number;
  /** Seconds of play, for Amaq Jamil's offers. */
  clock: number;
  offerLeft: number | null;
  offersDone: number;
  isBusy: boolean;
  isDone: boolean;
}

export const keyOf = ({ row, id }: End) => `${row}:${id}`;

export function createState(specification: Specification): SessionState {
  return {
    step: 0,
    links: [],
    history: [],
    selected: null,
    isFlipped: false,
    chained: false,
    asking: null,
    card: null,
    crossed: [],
    checking: null,
    buffer: "",
    far: null,
    hover: null,
    flash: null,
    patience: specification.patience,
    mistakes: 0,
    yielded: 0,
    resisted: 0,
    broken: 0,
    clock: 0,
    offerLeft: null,
    offersDone: 0,
    isBusy: false,
    isDone: false,
  };
}

/** Links a step starts with: its given links (locked when the step says so) and, when carried, earlier ones. */
export function startLinks(step: Step, history: Link[]): Link[] {
  if (step.kind === "aturan") return [];
  const rowOf = (id: string) => {
    const hasItemInRow = ({ items }: Row) => some(items, { id });
    return findIndex(step.rows, hasItemInRow);
  };
  const createGivenLink = ([first, second]: Pair): Link => ({
    up: rowOf(first),
    lower: rowOf(first) + 1,
    first,
    second,
    isLocked: !!step.lock,
  });
  const given = map(step.given ?? [], createGivenLink);
  if (step.kind !== "pasang" || !step.carry) return given;
  const inRow = (row: number, id: string) => some(step.rows[row].items, { id });
  const isLinkOfFirstRows = ({ first, second }: Link) => inRow(0, first) && inRow(1, second);
  const lockCarriedLink = (link: Link) => ({ ...link, up: 0, lower: 1, isLocked: true });
  const carried = history.filter(isLinkOfFirstRows).map(lockCarriedLink);
  return [...given, ...carried];
}

export const blemishOf = ({ mistakes, yielded, broken }: SessionState) => mistakes + yielded + broken;

export function hudItems(specification: Specification, state: SessionState, labels: Labels): HudItem[] {
  const { hudStep, hudPatience, hudBlemish, hudResist } = labels;
  const { steps, tempt } = specification;
  const blemish = blemishOf(state);
  return compact([
    { label: hudStep, value: `${Math.min(state.step + 1, steps.length)}/${steps.length}` },
    {
      label: hudPatience,
      value: `${state.patience}/${specification.patience}`,
      tone: state.patience <= 1 ? "bad" : "default",
    },
    {
      label: hudBlemish,
      value: String(blemish),
      tone: match(blemish)
        .returnType<HudItem["tone"]>()
        .when(constant(blemish === 0), constant("good"))
        .when(constant(blemish <= 2), constant("warn"))
        .otherwise(constant("bad")),
    },
    (tempt ?? []).length > 0
      ? { label: hudResist, value: `${state.resisted}/${(tempt ?? []).length}`, tone: "default" }
      : null,
  ] satisfies (HudItem | null)[]);
}
