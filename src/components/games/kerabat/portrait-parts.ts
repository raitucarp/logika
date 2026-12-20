import { clamp, filter, flatMap, map, max, min, some, sumBy, zip } from "lodash-es";
import { match } from "ts-pattern";
import { BASE_Y } from "./board";
import { at, RISE, SINK } from "./layout";
import { SIZE, otherText } from "./sprites";
import { isAudit } from "./state";
import { fill, lineOf } from "./text";
import type { Labels, Specification, Testimony } from "./types";

interface Spot {
  item: Item;
}

/** The notice board grid and the stacked service corners of both arrangements. */

/** World width of a sign with this text and height. */
export type Measure = (text: string, size: number) => number;

const GAP = 0.12;
/** Props of the stair, elder, crier and thatcher shrink on phones; their tags sit just above them. */
const PROPS = 0.45;
const TAGS = { gate: 1.22, elder: 1.5, news: 1.18, roof: 1.22 };
/** How far a prop reaches below its tag's ground point on screen (its front edge). */
const FRONT = 0.25;
/** Roof plaques stand this far in front of the thatcher, so his hit volume never hides them. */
const PLAQUE_DEPTH = 1.0;

const arrivesLater = ({ after }: Testimony) => (after ?? 0) > 0;

/**
 * Board cells: the title, then one per testimony (or the rule); a footer
 * takes the cell of a line still to come. Struck lines keep their text (the
 * grey look marks them), so the grid never widens.
 */
export function boardGrid(
  specification: Specification,
  labels: Labels,
  ui: number,
  measure: Measure,
  room: number,
  tallest = Infinity
) {
  const { ruleLine, ruleTitle, boardTitle, newsFooter } = labels;
  const { testimonies, modulus } = specification;
  const [head, line, foot] = [otherText(SIZE.head, ui), otherText(SIZE.line, ui), otherText(SIZE.footer, ui)];
  const tests = testimonies ?? [];
  const readLine = (testimony: Testimony) => lineOf(labels, testimony);
  const lines = modulus ? [fill(ruleLine, { n: modulus })] : map(tests, readLine);
  const later = filter(tests, arrivesLater).length;
  const measureEachLine = (eachLine: string) => measure(eachLine, line);
  const widths = [
    measure(modulus ? ruleTitle : boardTitle, head),
    ...map(lines, measureEachLine),
    ...(later ? [measure(fill(newsFooter, { n: later }), foot)] : []),
  ];
  const pitch = (max(widths) ?? 1) + GAP;
  const cells = 1 + (modulus ? 1 : tests.length);
  const row = Math.max(head, line, foot) + 0.06;
  const heightOf = (columns: number) => Math.ceil(cells / columns) * row + 0.12;
  // As many columns as fit across, or (beside the houses) as few as keep the board no taller than `tallest`.
  const across = clamp(Math.floor((room + GAP) / pitch), 1, 3);
  const fitsHeight = (columnCount: number) => heightOf(columnCount) <= tallest;
  const columns = Number.isFinite(tallest) ? ([1, 2, 3].find(fitsHeight) ?? 3) : across;
  const rows = Math.ceil(cells / columns);
  const height = heightOf(columns);
  return {
    grid: { columns, pitch, row, rows, height: height / RISE },
    height,
    base: RISE * BASE_Y,
    width: columns * pitch + 0.25,
  };
}

type Item = "roof" | "elder" | "news" | "gate";

/** The thatcher (with the roof plaques under his sign), the elder, the crier and the stair, stacked in free cells. */
export function serviceStacks(specification: Specification, labels: Labels, ui: number, measure: Measure) {
  const { gateSign, approveSign, checkSign, newsSign, roofSign } = labels;
  const { testimonies, declare, villagers } = specification;
  const sizes = {
    gate: otherText(SIZE.gate, ui),
    elder: otherText(SIZE.elder, ui),
    news: otherText(SIZE.news, ui),
    roof: otherText(SIZE.roof, ui),
  };
  const plaqueHeight = otherText(SIZE.plaque, ui);
  const step = Math.max(plaqueHeight, ...Object.values(sizes)) + 0.07;
  const plaqueWidth = measure("6", plaqueHeight) + GAP;
  const hasNews = some(testimonies ?? [], arrivesLater);
  const choices = declare ? Math.min(villagers.length, 6) : 0;
  const rowsOf = (item: Item) => (item === "roof" ? 1 + Math.ceil(choices / 3) : 1);
  const width = Math.max(
    measure(gateSign, sizes.gate),
    measure(isAudit(specification) ? approveSign : checkSign, sizes.elder),
    hasNews ? measure(fill(newsSign, { n: 9 }), sizes.news) : 0,
    measure(fill(roofSign, { n: 9 }), sizes.roof),
    3 * plaqueWidth
  );
  const items: Item[] = ["roof", "elder", ...(hasNews ? (["news"] as const) : []), "gate"];

  /** Plaque k under the thatcher's sign, in rows of three (local to the thatcher). */
  const plaque = (plaqueIndex: number) => {
    const y = RISE * TAGS.roof - (Math.floor(plaqueIndex / 3) + 1) * step;
    return at(((plaqueIndex % 3) - 1) * plaqueWidth, PLAQUE_DEPTH, (y + SINK * PLAQUE_DEPTH) / RISE);
  };

  /** Stacks the items from `top` down in the free cells (centred at `cells`); one cell takes all, three split them. */
  const place = (cells: number[], top: number) => {
    const whenOne = (): Item[][] => [items];
    const whenTwo = (): Item[][] => [items.slice(0, 2), items.slice(2)];
    const otherwiseGroups = (): Item[][] => [["roof"], ["elder"], items.slice(2)];
    const groups = match(cells.length)
      .returnType<Item[][]>()
      .with(1, whenOne)
      .with(2, whenTwo)
      .otherwise(otherwiseGroups);
    const xValues = cells.slice(-groups.length);
    const createSpot = ([group = [], screenX = 0]: [Item[] | undefined, number | undefined]) => {
      const countRowsBefore = (_: Item, index: number) => sumBy(group.slice(0, index), rowsOf);
      const starts = map(group, countRowsBefore);
      const placeCellItem = (item: Item, index: number) => {
        const tag = top - step / 2 - starts[index] * step;
        const last = tag - (rowsOf(item) - 1) * step - step / 2;
        return {
          item,
          spot: { screenX, screenY: tag - RISE * TAGS[item] },
          bottom: Math.min(last, tag - RISE * TAGS[item] - FRONT),
        };
      };
      return map(group, placeCellItem);
    };
    const spots = flatMap(zip(groups, xValues), createSpot);
    const spotOf = (item: Item) => {
      const isItem = (spot: Spot) => spot.item === item;
      return spots.find(isItem)?.spot ?? spots[spots.length - 1].spot;
    };
    return {
      gate: spotOf("gate"),
      roof: spotOf("roof"),
      news: spotOf("news"),
      elder: spotOf("elder"),
      bottom: min(map(spots, "bottom")) ?? top,
    };
  };

  return { width, tags: TAGS, plaque, props: PROPS, place };
}
