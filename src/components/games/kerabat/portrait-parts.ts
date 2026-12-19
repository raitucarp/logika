import { clamp, filter, flatMap, map, max, min, some, sumBy, zip } from "lodash-es";
import { match } from "ts-pattern";
import { BASE_Y } from "./board";
import { at, RISE, SINK } from "./layout";
import { SIZE, txt } from "./sprites";
import { isAudit } from "./state";
import { fill, lineOf } from "./text";
import type { Labels, Spec } from "./types";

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
const PLAQUE_D = 1.0;

/**
 * Board cells: the title, then one per testimony (or the rule); a footer
 * takes the cell of a line still to come. Struck lines keep their text (the
 * grey look marks them), so the grid never widens.
 */
export function boardGrid(spec: Spec, labels: Labels, ui: number, measure: Measure, room: number, tallest = Infinity) {
  const { ruleLine, ruleTitle, boardTitle, newsFooter } = labels;
  const { testimonies, modulus } = spec;
  const [head, line, foot] = [txt(SIZE.head, ui), txt(SIZE.line, ui), txt(SIZE.footer, ui)];
  const tests = testimonies ?? [];
  const lines = modulus
    ? [fill(ruleLine, { n: modulus })]
    : map(tests, (testimony) => lineOf(labels, testimony));
  const later = filter(tests, ({ after }) => (after ?? 0) > 0).length;
  const widths = [
    measure(modulus ? ruleTitle : boardTitle, head),
    ...map(lines, (eachLine) => measure(eachLine, line)),
    ...(later ? [measure(fill(newsFooter, { n: later }), foot)] : []),
  ];
  const pitch = (max(widths) ?? 1) + GAP;
  const cells = 1 + (modulus ? 1 : tests.length);
  const row = Math.max(head, line, foot) + 0.06;
  const heightOf = (cols: number) => Math.ceil(cells / cols) * row + 0.12;
  // As many columns as fit across, or (beside the houses) as few as keep the board no taller than `tallest`.
  const across = clamp(Math.floor((room + GAP) / pitch), 1, 3);
  const cols = Number.isFinite(tallest) ? ([1, 2, 3].find((c) => heightOf(c) <= tallest) ?? 3) : across;
  const rows = Math.ceil(cells / cols);
  const height = heightOf(cols);
  return { grid: { cols, pitch, row, rows, h: height / RISE }, height, base: RISE * BASE_Y, width: cols * pitch + 0.25 };
}

type Item = "roof" | "elder" | "news" | "gate";

/** The thatcher (with the roof plaques under his sign), the elder, the crier and the stair, stacked in free cells. */
export function serviceStacks(spec: Spec, labels: Labels, ui: number, measure: Measure) {
  const { gateSign, approveSign, checkSign, newsSign, roofSign } = labels;
  const { testimonies, declare, villagers } = spec;
  const sizes = { gate: txt(SIZE.gate, ui), elder: txt(SIZE.elder, ui), news: txt(SIZE.news, ui), roof: txt(SIZE.roof, ui) };
  const plaqueH = txt(SIZE.plaque, ui);
  const step = Math.max(plaqueH, ...Object.values(sizes)) + 0.07;
  const plaqueW = measure("6", plaqueH) + GAP;
  const hasNews = some(testimonies ?? [], ({ after }) => (after ?? 0) > 0);
  const choices = declare ? Math.min(villagers.length, 6) : 0;
  const rowsOf = (item: Item) => (item === "roof" ? 1 + Math.ceil(choices / 3) : 1);
  const width = Math.max(
    measure(gateSign, sizes.gate),
    measure(isAudit(spec) ? approveSign : checkSign, sizes.elder),
    hasNews ? measure(fill(newsSign, { n: 9 }), sizes.news) : 0,
    measure(fill(roofSign, { n: 9 }), sizes.roof),
    3 * plaqueW
  );
  const items: Item[] = ["roof", "elder", ...(hasNews ? (["news"] as const) : []), "gate"];

  /** Plaque k under the thatcher's sign, in rows of three (local to the thatcher). */
  const plaque = (k: number) => {
    const y = RISE * TAGS.roof - (Math.floor(k / 3) + 1) * step;
    return at(((k % 3) - 1) * plaqueW, PLAQUE_D, (y + SINK * PLAQUE_D) / RISE);
  };

  /** Stacks the items from `top` down in the free cells (centred at `cells`); one cell takes all, three split them. */
  const place = (cells: number[], top: number) => {
    const groups = match(cells.length)
      .returnType<Item[][]>()
      .with(1, () => [items])
      .with(2, () => [items.slice(0, 2), items.slice(2)])
      .otherwise(() => [["roof"], ["elder"], items.slice(2)]);
    const xs = cells.slice(-groups.length);
    const spots = flatMap(zip(groups, xs), ([group = [], sx = 0]) => {
      const starts = map(group, (_, index) => sumBy(group.slice(0, index), rowsOf));
      return map(group, (item, index) => {
        const tag = top - step / 2 - starts[index] * step;
        const last = tag - (rowsOf(item) - 1) * step - step / 2;
        return { item, spot: { sx, sy: tag - RISE * TAGS[item] }, bottom: Math.min(last, tag - RISE * TAGS[item] - FRONT) };
      });
    });
    const spotOf = (item: Item) => spots.find((spot) => spot.item === item)?.spot ?? spots[spots.length - 1].spot;
    return { gate: spotOf("gate"), roof: spotOf("roof"), news: spotOf("news"), elder: spotOf("elder"), bottom: min(map(spots, "bottom")) ?? top };
  };

  return { width, tags: TAGS, plaque, props: PROPS, place };
}
