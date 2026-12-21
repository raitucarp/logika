import React from "react";
import { CURRICULUM_LANES, catalogPartOf } from "@/lib/curriculum/graph";
import { partClassOf } from "@/lib/skills/skill-classes";
import { polar, sectorOf } from "./geometry";
import { EMBLEM, EMBLEM_SEATS, INNER_RADIUS } from "./emblem-seats";
import { partEmblem } from "./realm-look";
import { treeScene as treeSceneStyles } from "./TreeScene.styles";

/** The circle every emblem is cut to; the scene defines it once. */
export const EMBLEM_CLIP_ID = "tree-emblem";

/** The realm name runs along the top of its emblem, like an inscription on a medal. */
const NAME_RADIUS = EMBLEM + 20;
/** The arc runs past the emblem's sides, 30° below them, so it holds a title of three words. */
const ARC_DROP_RADIANS = Math.PI / 6;
const ARC_SIDE = NAME_RADIUS * Math.cos(ARC_DROP_RADIANS);
const ARC_LOW = NAME_RADIUS * Math.sin(ARC_DROP_RADIANS);
/** Titles longer than this use the smaller letters. */
const LONG_TITLE_LETTERS = 18;
const EMBLEM_SIZE = EMBLEM * 2;
const EMBLEM_GLOW_RADIUS = EMBLEM + 14;
const EMBLEM_OUTER_RADIUS = EMBLEM + 6;

/** An emblem picture fills its square, then is cut to a circle. */
const EMBLEM_CROP = { preserveAspectRatio: "xMidYMid slice", clipPath: `url(#${EMBLEM_CLIP_ID})` } as const;
const ARC_FILL = "none";
/** The name sits at the middle of its arc. */
const NAME_PLACE = { startOffset: "50%", textAnchor: "middle" } as const;

type Lane = (typeof CURRICULUM_LANES)[number];

interface RealmProps {
  readonly lane: Lane;
  readonly laneIndex: number;
}

/** The line between a realm and the one before it, stopping short of both emblems. */
function RealmBorder({ lane, laneIndex }: RealmProps) {
  const { from } = sectorOf(lane);
  const seat = EMBLEM_SEATS[laneIndex];
  const previousSeat = EMBLEM_SEATS[(laneIndex + EMBLEM_SEATS.length - 1) % EMBLEM_SEATS.length];
  const borderReach = Math.min(seat.radius, previousSeat.radius) - EMBLEM;
  const borderStart = polar(from, INNER_RADIUS - 90);
  const borderEnd = polar(from, borderReach);
  return (
    <line
      x1={borderStart.x}
      y1={borderStart.y}
      x2={borderEnd.x}
      y2={borderEnd.y}
      className={treeSceneStyles.divider()}
    />
  );
}

interface RealmPlaceProps {
  readonly part: Lane["part"];
  readonly x: number;
  readonly y: number;
}

/** The realm's picture, cut round, in a glow and two rings. */
const EmblemMedal = ({ part, x, y }: RealmPlaceProps) => (
  <>
    <circle cx={x} cy={y} r={EMBLEM_GLOW_RADIUS} className={treeSceneStyles.emblemGlow()} />
    <image
      href={partEmblem(part)}
      x={x - EMBLEM}
      y={y - EMBLEM}
      width={EMBLEM_SIZE}
      height={EMBLEM_SIZE}
      {...EMBLEM_CROP}
      className={treeSceneStyles.emblem()}
    />
    <circle cx={x} cy={y} r={EMBLEM} className={treeSceneStyles.emblemRing()} />
    <circle cx={x} cy={y} r={EMBLEM_OUTER_RADIUS} className={treeSceneStyles.emblemOuter()} />
  </>
);

/** The part's class title, written along an arc over its emblem. */
function ArchedName({ part, x, y }: RealmPlaceProps) {
  const arcId = `realm-arc-${part}`;
  const arcHref = `#${arcId}`;
  const arcPath = `M ${x - ARC_SIDE} ${y + ARC_LOW} A ${NAME_RADIUS} ${NAME_RADIUS} 0 1 1 ${x + ARC_SIDE} ${y + ARC_LOW}`;
  const partClass = partClassOf(part, catalogPartOf(part)?.realmName ?? part);
  const nameClassName = treeSceneStyles.realmName({ long: partClass.length > LONG_TITLE_LETTERS });
  return (
    <>
      <path id={arcId} d={arcPath} fill={ARC_FILL} />
      <text className={nameClassName}>
        <textPath href={arcHref} {...NAME_PLACE}>
          {partClass}
        </textPath>
      </text>
    </>
  );
}

type EmblemGroupProps = React.PropsWithChildren;

const EmblemGroup = ({ children }: EmblemGroupProps) => <g>{children}</g>;

/** One realm on the rim: the border before it, its emblem in a glow and rings, and its class title arched above. */
export function RealmEmblem({ lane, laneIndex }: RealmProps) {
  const { part } = lane;
  const { angle, radius } = EMBLEM_SEATS[laneIndex];
  const { x, y } = polar(angle, radius);
  return (
    <EmblemGroup>
      <RealmBorder lane={lane} laneIndex={laneIndex} />
      <EmblemMedal part={part} x={x} y={y} />
      <ArchedName part={part} x={x} y={y} />
    </EmblemGroup>
  );
}
