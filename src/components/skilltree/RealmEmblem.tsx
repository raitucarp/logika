import React from "react";
import { CURRICULUM_LANES, catalogPartOf } from "@/lib/curriculum/graph";
import { EMBLEM, EMBLEM_SEATS, INNER_R, polar, sectorOf } from "./geometry";
import { partEmblem } from "./realm-look";
import { treeScene as s } from "./TreeScene.styles";

/** The circle every emblem is cut to; the scene defines it once. */
export const EMBLEM_CLIP_ID = "tree-emblem";

/** The realm name runs along the top of its emblem, like an inscription on a medal. */
const NAME_R = EMBLEM + 20;
const EMBLEM_SIZE = EMBLEM * 2;
const EMBLEM_GLOW_R = EMBLEM + 14;
const EMBLEM_OUTER_R = EMBLEM + 6;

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
  const borderReach = Math.min(seat.r, previousSeat.r) - EMBLEM;
  const borderStart = polar(from, INNER_R - 90);
  const borderEnd = polar(from, borderReach);
  return <line x1={borderStart.x} y1={borderStart.y} x2={borderEnd.x} y2={borderEnd.y} className={s.divider()} />;
}

interface RealmPlaceProps {
  readonly part: Lane["part"];
  readonly x: number;
  readonly y: number;
}

/** The realm's picture, cut round, in a glow and two rings. */
const EmblemMedal = ({ part, x, y }: RealmPlaceProps) => (
  <>
    <circle cx={x} cy={y} r={EMBLEM_GLOW_R} className={s.emblemGlow()} />
    <image
      href={partEmblem(part)}
      x={x - EMBLEM}
      y={y - EMBLEM}
      width={EMBLEM_SIZE}
      height={EMBLEM_SIZE}
      {...EMBLEM_CROP}
      className={s.emblem()}
    />
    <circle cx={x} cy={y} r={EMBLEM} className={s.emblemRing()} />
    <circle cx={x} cy={y} r={EMBLEM_OUTER_R} className={s.emblemOuter()} />
  </>
);

/** The realm's name, written along an arc over its emblem. */
function ArchedName({ part, x, y }: RealmPlaceProps) {
  const arcId = `realm-arc-${part}`;
  const arcHref = `#${arcId}`;
  const arcPath = `M ${x - NAME_R} ${y} A ${NAME_R} ${NAME_R} 0 0 1 ${x + NAME_R} ${y}`;
  const realmName = catalogPartOf(part)?.realmName ?? part;
  return (
    <>
      <path id={arcId} d={arcPath} fill={ARC_FILL} />
      <text className={s.realmName()}>
        <textPath href={arcHref} {...NAME_PLACE}>
          {realmName}
        </textPath>
      </text>
    </>
  );
}

/** One realm on the rim: the border before it, its emblem in a glow and rings, and its name arched above. */
export function RealmEmblem({ lane, laneIndex }: RealmProps) {
  const { part } = lane;
  const { angle, r } = EMBLEM_SEATS[laneIndex];
  const { x, y } = polar(angle, r);
  return (
    <g>
      <RealmBorder lane={lane} laneIndex={laneIndex} />
      <EmblemMedal part={part} x={x} y={y} />
      <ArchedName part={part} x={x} y={y} />
    </g>
  );
}
