import React from "react";
import { INK, washOf } from "./inks";

/** The ikat dyes of the three woe: indigo, noni red, turmeric. */
export const NILA = "#4a5bc4";

const HOUSE = {
  roof: {
    d: "M-13 -11 L0 -34 L13 -11 Z",
    stroke: INK.soft,
    strokeWidth: "1.6",
    fill: washOf(INK.gold, 14),
    strokeLinejoin: "round",
  },
  walls: {
    x: "-9",
    y: "-11",
    width: "18",
    height: "9",
    rx: "1",
    stroke: INK.soft,
    strokeWidth: "1.4",
    fill: washOf(INK.soft, 18),
  },
  ikatBand: { d: "M-9 -9 H9", strokeWidth: "2.6" },
  footing: {
    x: "-12",
    y: "-2",
    width: "24",
    height: "4",
    rx: "1",
    stroke: INK.soft,
    strokeWidth: "1.2",
    fill: washOf(INK.soft, 30),
  },
} as const;

interface HouseProps {
  readonly x: number;
  readonly y: number;
  readonly dye: string;
  readonly scale?: number;
}

/** A Ngada house: stone footing, plank walls with an ikat band, and a tall steep thatch roof; floor at (x, y). */
export function House({ x, y, dye, scale = 1 }: HouseProps) {
  const placeTransform = `translate(${x} ${y}) scale(${scale})`;
  return (
    <g transform={placeTransform}>
      <path {...HOUSE.roof} />
      <rect {...HOUSE.walls} />
      <path {...HOUSE.ikatBand} stroke={dye} />
      <rect {...HOUSE.footing} />
    </g>
  );
}

const HEAD_STROKE = { strokeWidth: "1.8", strokeLinejoin: "round" } as const;

interface HeadProps {
  readonly path: string;
  readonly color: string;
}

const Head = ({ path: otherPath, color }: HeadProps) => <path d={otherPath} stroke={color} {...HEAD_STROKE} />;

const LOOP_HOUSES = {
  indigoHouse: { x: 38, y: 70, dye: NILA },
  turmericHouse: { x: 82, y: 70, dye: INK.gold },
  indigoLoop: { d: "M34 36 C16 12 52 8 42 34", stroke: NILA, strokeWidth: "2" },
  indigoHead: { path: "M39 31 L42 35 L45 30", color: NILA },
  turmericLoop: { d: "M78 36 C68 8 104 12 86 34", stroke: INK.gold, strokeWidth: "2" },
  turmericHead: { path: "M83 31 L86 35 L89 30", color: INK.gold },
} as const;

export function LoopHouses() {
  return (
    <>
      <House {...LOOP_HOUSES.indigoHouse} />
      <House {...LOOP_HOUSES.turmericHouse} />
      <path {...LOOP_HOUSES.indigoLoop} />
      <Head {...LOOP_HOUSES.indigoHead} />
      <path {...LOOP_HOUSES.turmericLoop} />
      <Head {...LOOP_HOUSES.turmericHead} />
    </>
  );
}

const TWO_WAY_TITIAN = {
  leftHouse: { x: 24, y: 72, dye: INK.primary },
  rightHouse: { x: 96, y: 72, dye: INK.primary },
  titian: { d: "M38 64 H82 M42 60 V68 M52 60 V68 M62 60 V68 M72 60 V68", stroke: INK.soft, strokeWidth: "1.3" },
  there: { d: "M28 36 Q60 8 92 36", stroke: INK.primary, strokeWidth: "2" },
  thereHead: { path: "M87 32 L92 36 L86 37", color: INK.primary },
  back: { d: "M92 44 Q60 26 28 44", stroke: INK.secondary, strokeWidth: "2" },
  backHead: { path: "M33 40 L28 44 L34 45", color: INK.secondary },
} as const;

export function TwoWayTitian() {
  return (
    <>
      <House {...TWO_WAY_TITIAN.leftHouse} />
      <House {...TWO_WAY_TITIAN.rightHouse} />
      <path {...TWO_WAY_TITIAN.titian} />
      <path {...TWO_WAY_TITIAN.there} />
      <Head {...TWO_WAY_TITIAN.thereHead} />
      <path {...TWO_WAY_TITIAN.back} />
      <Head {...TWO_WAY_TITIAN.backHead} />
    </>
  );
}

const SHORTCUT_TRIO = {
  leftHouse: { x: 22, y: 78, dye: NILA, scale: 0.75 },
  middleHouse: { x: 60, y: 60, dye: NILA, scale: 0.75 },
  rightHouse: { x: 98, y: 78, dye: NILA, scale: 0.75 },
  steps: { d: "M26 50 L52 38 M68 38 L94 50", stroke: INK.secondary, strokeWidth: "2" },
  firstHead: { path: "M47 38 L52 38 L49 42", color: INK.secondary },
  secondHead: { path: "M89 50 L94 50 L91 46", color: INK.secondary },
  shortcut: { d: "M20 46 Q60 -6 100 46", stroke: INK.gold, strokeWidth: "2.4" },
  shortcutHead: { path: "M97 40 L100 46 L94 44", color: INK.gold },
} as const;

export function ShortcutTrio() {
  return (
    <>
      <House {...SHORTCUT_TRIO.leftHouse} />
      <House {...SHORTCUT_TRIO.middleHouse} />
      <House {...SHORTCUT_TRIO.rightHouse} />
      <path {...SHORTCUT_TRIO.steps} />
      <Head {...SHORTCUT_TRIO.firstHead} />
      <Head {...SHORTCUT_TRIO.secondHead} />
      <path {...SHORTCUT_TRIO.shortcut} />
      <Head {...SHORTCUT_TRIO.shortcutHead} />
    </>
  );
}
