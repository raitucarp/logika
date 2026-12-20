import { FULL_SIZE, STAGE_INK } from "./stage-kit";

export const CORAL = STAGE_INK.coral;

export const TEAL = STAGE_INK.teal;

const GOLD = STAGE_INK.gold;

export const PAIRS_ORDER_SCENE = {
  canvas: { viewBox: "0 0 860 330", style: FULL_SIZE },
  unorderedTitle: { x: "215", y: "34", textAnchor: "middle", fill: GOLD, fontSize: "20", fontWeight: "bold" },
  leftBrace: { x: "80", y: "186", fill: GOLD, fontSize: "120", fontWeight: "300" },
  rightBrace: { x: "312", y: "186", fill: GOLD, fontSize: "120", fontWeight: "300" },
  samePlate: {
    x: "120",
    y: "248",
    width: "190",
    height: "40",
    rx: "20",
    fill: "rgba(94,234,212,0.16)",
    stroke: "#5EEAD4",
  },
  sameText: { x: "215", y: "275", textAnchor: "middle", fill: "#5EEAD4", fontSize: "18", fontWeight: "bold" },
  divider: { x1: "430", y1: "40", x2: "430", y2: "300", stroke: "rgba(148,163,184,0.25)", strokeDasharray: "6 6" },
  orderedTitle: { x: "645", y: "34", textAnchor: "middle", fill: GOLD, fontSize: "20", fontWeight: "bold" },
  leftAngle: { x: "500", y: "186", fill: GOLD, fontSize: "110", fontWeight: "300" },
  rightAngle: { x: "752", y: "186", fill: GOLD, fontSize: "110", fontWeight: "300" },
  firstText: { x: "595", y: "88", textAnchor: "middle", fill: CORAL, fontSize: "15", fontWeight: "bold" },
  secondText: { x: "695", y: "88", textAnchor: "middle", fill: TEAL, fontSize: "15", fontWeight: "bold" },
  firstSlot: {
    x: "560",
    y: "112",
    width: "70",
    height: "76",
    rx: "16",
    fill: "none",
    stroke: CORAL,
    strokeDasharray: "5 4",
  },
  secondSlot: {
    x: "660",
    y: "112",
    width: "70",
    height: "76",
    rx: "16",
    fill: "none",
    stroke: TEAL,
    strokeDasharray: "5 4",
  },
  verdictPlate: { x: "550", y: "248", width: "190", height: "40", rx: "20" },
  verdictText: { x: "645", y: "275", textAnchor: "middle", fontSize: "18", fontWeight: "bold" },
} as const;
