import { map, range } from "lodash-es";
import { INK, NO_OUTLINE } from "./inks";
import { centerX, centerY, guestAt, plateAt, SUBS, WOOD } from "./begibung-trays-geometry";

const LABEL_TEXT = { textAnchor: "middle", fontWeight: "bold", stroke: NO_OUTLINE } as const;

interface LabelProps {
  readonly x: number;
  readonly y: number;
  readonly content: string;
  readonly color?: string;
  readonly size?: number;
}

export function Label({ x, y, content, color = INK.soft, size = 3.4 }: LabelProps) {
  return (
    <text x={x} y={y} {...LABEL_TEXT} fontSize={size} fill={color}>
      {content}
    </text>
  );
}

const BERUGAQ = {
  post: { stroke: INK.soft, strokeWidth: "1.2" },
  floor: { d: "M14 14 H106 L112 52 H8 Z", fill: WOOD, stroke: INK.soft, strokeWidth: "1.1" },
  legs: { d: "M60 14 V4 M60 52 V42 M12 52 V58 M108 52 V58", stroke: INK.soft, strokeWidth: "1.2" },
  material: {
    cx: centerX,
    cy: centerY,
    rx: 32,
    ry: 19,
    stroke: INK.gold,
    strokeWidth: "0.8",
    strokeDasharray: "2 1.5",
  },
} as const;

const renderPost = ([x, y]: number[]) => {
  const postKey = `${x}-${y}`;
  const postPath = `M${x} ${y} V${y - 10}`;
  return <path key={postKey} d={postPath} {...BERUGAQ.post} />;
};

/** Step 1 · the berugaq floor on its legs, six posts, and the round pandan mat. */
export function Berugaq() {
  const posts = map(
    [
      [14, 14],
      [106, 14],
      [8, 52],
      [112, 52],
    ],
    renderPost
  );
  return (
    <>
      <path {...BERUGAQ.floor} />
      {posts}
      <path {...BERUGAQ.legs} />
      <ellipse {...BERUGAQ.material} />
    </>
  );
}

const GUESTS = {
  head: { r: 2.2, stroke: INK.soft, strokeWidth: "0.9" },
  shoulders: { stroke: INK.soft, strokeWidth: "0.9" },
  dulang: { cx: centerX, cy: centerY, rx: 8, ry: 5, fill: WOOD, stroke: INK.soft, strokeWidth: "1" },
  tembolaq: {
    d: `M${centerX - 6} ${centerY} L${centerX} ${centerY - 8} L${centerX + 6} ${centerY}`,
    stroke: INK.primary,
    strokeWidth: "1",
  },
} as const;

const renderGuest = (index: number) => {
  const guest = guestAt(index);
  const labelX = guest.x + (guest.x < centerX ? -6 : 6);
  const headCenterY = guest.y - 3;
  const shouldersPath = `M${guest.x - 3.5} ${guest.y + 2} Q${guest.x} ${guest.y - 2} ${guest.x + 3.5} ${guest.y + 2}`;
  const nameTagValue = `t${SUBS[index]}`;
  return (
    <g key={index}>
      <circle cx={guest.x} cy={headCenterY} {...GUESTS.head} />
      <path d={shouldersPath} {...GUESTS.shoulders} />
      <Label x={labelX} y={guest.y} content={nameTagValue} />
    </g>
  );
};

/** Step 2 · the dulang under its tembolaq, and the guests t₁ … t₄ round it. */
export function Guests() {
  const guests = map(range(4), renderGuest);
  return (
    <>
      <ellipse {...GUESTS.dulang} />
      <path {...GUESTS.tembolaq} />
      {guests}
    </>
  );
}

const PLATES = {
  cord: { stroke: INK.secondary, strokeWidth: "0.8" },
  plate: { rx: 3, ry: 1.7, fill: INK.surface, stroke: INK.soft, strokeWidth: "0.8" },
} as const;

const renderPlate = (index: number) => {
  const guest = guestAt(index);
  const plate = plateAt(index);
  const cordPath = `M${guest.x} ${guest.y} L${plate.x} ${plate.y}`;
  return (
    <g key={index}>
      <path d={cordPath} {...PLATES.cord} />
      <ellipse cx={plate.x} cy={plate.y} {...PLATES.plate} />
    </g>
  );
};

/** Step 3 · plates p_i before the guests, tied by teal cords: f(t_i) = p_i. */
export function Plates() {
  const plates = map(range(4), renderPlate);
  return <>{plates}</>;
}
