import { match } from "ts-pattern";
import { constant, map } from "lodash-es";
import { FULL_SIZE, STAGE_INK, type StageLabels } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

interface RenderPairCardInput {
  index: number;
  isPassing: boolean;
  row: number;
  column: number;
}

const CORAL = STAGE_INK.coral;

const GOLD = STAGE_INK.gold;

const INK = STAGE_INK.cream;

export const RELATION_SET_PAIRS_SCENE = {
  verdictText: { textAnchor: "middle", fontSize: "14", fontWeight: "bold" },
  cardBox: { rx: "12", strokeWidth: "2" },
  pairText: { textAnchor: "middle", fill: INK, fontSize: "18", fontWeight: "bold" },
  passedBox: { width: "86", height: "42", rx: "12", fill: CORAL },
  passedText: { x: "43", y: "27", textAnchor: "middle", fill: "#fff", fontSize: "18", fontWeight: "bold" },
  summary: { transform: "translate(430, 304)" },
  summaryPlate: {
    x: "-230",
    y: "-24",
    width: "460",
    height: "40",
    rx: "20",
    fill: "rgba(15,23,42,0.75)",
    stroke: "rgba(235,193,99,0.55)",
  },
  summaryText: { y: "4", textAnchor: "middle", fill: GOLD, fontSize: "19", fontWeight: "bold" },
  canvas: { viewBox: "0 0 860 330", style: FULL_SIZE },
  poolTitle: { x: "214", y: "26", textAnchor: "middle", fill: GOLD, fontSize: "17", fontWeight: "bold" },
  rule: { transform: "translate(440, 150)" },
  ruleArrow: { d: "M0 0 H34 M26 -8 L36 0 L26 8", stroke: GOLD, strokeWidth: "3", fill: "none", strokeLinecap: "round" },
  ruleText: { x: "18", y: "-16", textAnchor: "middle", fill: GOLD, fontSize: "16", fontWeight: "bold" },
  bag: {
    x: "500",
    y: "36",
    width: "320",
    height: "230",
    rx: "26",
    fill: "rgba(240,100,73,0.08)",
    stroke: CORAL,
    strokeWidth: "2.5",
    strokeDasharray: "8 6",
  },
  bagTitle: { x: "660", y: "26", textAnchor: "middle", fill: CORAL, fontSize: "17", fontWeight: "bold" },
} as const;

interface PairCardsProps {
  readonly pairs: { row: number; column: number; index: number; isPassing: boolean }[];
  readonly cursor: number;
  readonly memberCount: number;
  readonly baseSet: string[];
  readonly labels: StageLabels;
}

/** The pairs of A × A, tested one after another by the rule. */
export function PairCards({ pairs, cursor, memberCount, baseSet, labels }: PairCardsProps) {
  const chipWidth = 84;
  const chipHeight = 44;
  const renderPairCard = ({ index: pairIndex, isPassing, row, column }: RenderPairCardInput) => {
    const isDone = pairIndex < cursor;
    const isLive = pairIndex === cursor;
    const x = 44 + (pairIndex % memberCount) * (chipWidth + 2);
    const y = 42 + Math.floor(pairIndex / memberCount) * (chipHeight + 8);
    const fill = match({ isDone, isPassing, isLive })
      .with({ isDone: true, isPassing: true }, constant("rgba(240,100,73,0.85)"))
      .with({ isLive: true }, constant("rgba(235,193,99,0.22)"))
      .otherwise(constant("rgba(255,255,255,0.05)"));
    const cardOpacity = isDone && !isPassing ? 0.35 : 1;
    const cardStroke = isLive ? GOLD : "rgba(255,255,255,0.22)";
    const verdictFill = isPassing ? GOLD : "#94a3b8";
    const verdictMark = isPassing ? labels.passMark : labels.failMark;
    const verdictText = { x: x + chipWidth - 14, y: y + 12 };
    const cardVerdict = isDone ? (
      <Drawing.Text {...verdictText} {...RELATION_SET_PAIRS_SCENE.verdictText} fill={verdictFill}>
        {verdictMark}
      </Drawing.Text>
    ) : null;
    const cardBoxWidth = chipWidth - 6;
    const pairText = { x: x + (chipWidth - 6) / 2, y: y + 28 };
    return (
      <Drawing.Group key={pairIndex} opacity={cardOpacity}>
        <Drawing.Rectangle
          x={x}
          y={y}
          width={cardBoxWidth}
          height={chipHeight}
          {...RELATION_SET_PAIRS_SCENE.cardBox}
          fill={fill}
          stroke={cardStroke}
        />
        <Drawing.Text {...pairText} {...RELATION_SET_PAIRS_SCENE.pairText}>
          {`⟨${baseSet[row]}, ${baseSet[column]}⟩`}
        </Drawing.Text>
        {cardVerdict}
      </Drawing.Group>
    );
  };
  const pairCards = map(pairs, renderPairCard);
  return <>{pairCards}</>;
}
