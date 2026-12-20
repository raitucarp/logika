import { every, find, map, max, range, some, sum } from "lodash-es";
import { match } from "ts-pattern";
import { FLOOR, type Spot } from "./layout";
import { buttonGap, GAP, ITEM_GAP, reach, zAt, type Dimensions, type ItemKind } from "./plan-parts";

interface Accumulator {
  top: number;
  spots: { kind: ItemKind; at: Spot }[];
}

interface AccumulateCentersInput {
  at: number;
  centersX: number[];
}

interface PlacedKind {
  kind: ItemKind;
}

const createToolKind = () => "tool" as const;

export interface ToolRowsContext {
  tool: Dimensions["tool"];
  textScale: number;
  dimensions: Dimensions;
  spoolDeltaX: number;
  antar: Dimensions["antar"];
  urai: Dimensions["urai"];
  tools: number;
  wide: number;
  benchFoot: number;
}

export const createToolRows = ({
  tool,
  textScale,
  dimensions,
  spoolDeltaX,
  antar,
  urai,
  tools,
  wide,
  benchFoot,
}: ToolRowsContext) => {
  // Station rows below the bench.
  const width = (kind: ItemKind) => {
    const whenTool = () => Math.max(tool * textScale, 1.25);
    const whenRack = () => Math.max(dimensions.rack * textScale, dimensions.spools * spoolDeltaX, 1.1);
    const otherwiseButtonWidth = () =>
      Math.max(kind === "urai" ? 0 : antar * textScale, kind === "antar" ? 0 : urai * textScale, 1.15);
    return match(kind).with("tool", whenTool).with("rack", whenRack).otherwise(otherwiseButtonWidth);
  };

  const row = map(range(tools), createToolKind);

  const rowWidth = (kinds: ItemKind[]) => sum(map(kinds, width)) + (kinds.length - 1) * ITEM_GAP;

  // The first choice whose rows all fit across: everything in one row, else two rows.
  const choices: ItemKind[][][] = [
    [["rack", ...row, "buttons"]],
    [
      ["rack", ...row],
      ["urai", "antar"],
    ],
    [row, ["rack", "urai", "antar"]],
    [row, ["rack", "buttons"]],
  ];

  const isChoiceWithinWidth = (choice: ItemKind[][]) => {
    const isRowWidthBelowWide = (itemKinds: ItemKind[]) => rowWidth(itemKinds) <= wide;
    return every(choice, isRowWidthBelowWide);
  };

  const rows = find(choices, isChoiceWithinWidth) ?? choices[3];

  const placeKindRow = (accumulator: Accumulator, kinds: ItemKind[]) => {
    const readItemKindTop = (itemKind: ItemKind) => reach(itemKind, textScale).top;
    const top = max(map(kinds, readItemKindTop)) ?? 0;
    const readItemKindFoot = (itemKind: ItemKind) => reach(itemKind, textScale).foot;
    const foot = Math.min(...map(kinds, readItemKindFoot));
    const base = accumulator.top - top;
    const accumulateCenters = ({ at, centersX }: AccumulateCentersInput, itemKind: ItemKind) => ({
      at: at + width(itemKind) + ITEM_GAP,
      centersX: [...centersX, at + width(itemKind) / 2],
    });
    const xValues = kinds.reduce<{ at: number; centersX: number[] }>(accumulateCenters, {
      at: -rowWidth(kinds) / 2,
      centersX: [],
    }).centersX;
    const createSpot = (kind: ItemKind, index: number): { kind: ItemKind; at: Spot } => ({
      kind,
      at: { x: xValues[index], z: zAt(FLOOR, base) },
    });
    const spots = map(kinds, createSpot);
    return { top: base + foot - GAP, spots: [...accumulator.spots, ...spots] };
  };

  const placed = rows.reduce<{ top: number; spots: { kind: ItemKind; at: Spot }[] }>(placeKindRow, {
    top: benchFoot - GAP,
    spots: [],
  });

  const spotOf = (kind: ItemKind, index = 0) => {
    const isKind = (spot: PlacedKind) => spot.kind === kind;
    return placed.spots.filter(isKind)[index]?.at ?? { x: 0, z: 0 };
  };

  const buttons = spotOf("buttons");

  const isColumn = some(placed.spots, { kind: "buttons" });

  const button = (kind: ItemKind, side: number): Spot =>
    isColumn ? { x: buttons.x, z: buttons.z + (side * buttonGap(textScale)) / 2 } : spotOf(kind);

  return { width, rowWidth, rows, placed, spotOf, button };
};
