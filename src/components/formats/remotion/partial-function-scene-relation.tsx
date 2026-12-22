"use client";

import React from "react";
import { constant, filter, indexOf, map, size, some, split } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit-parts";
import { Stamp } from "./function-graph-scene-kit";
import { WallSvg } from "./partial-function-scene-wall";
import { HUE, PARTIAL_FUNCTION_VIEW, exampleOf, list } from "./partial-function-scene-kit-parts";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

interface RenderWallPanelInput {
  entries: { x: string; y: string }[];
  title: string;
  stamp: string;
  color: string;
  at: number;
}

interface Entry {
  x: string;
  y: string;
}

const CELL = 30;
const Y = 62;
const X = [95, 385, 675];
const SWEEP_FROM = 12;
const SWEEP_STEP = 11;
const SERIAL_AT = 72;

const pairOf = (raw: string) => {
  const [x, y] = split(raw, ">");
  return { x: x ?? "", y: y ?? "" };
};

const RELATION_SCENE_VERDICT = { y: 300 } as const;

const whenAdded = () => "gold" as const;
const whenClashing = () => "warn" as const;

/** Babak 3: three walls read column by column. At most one dot: a partial function. Two dots: none. No empty column: total. */
export function RelationScene({ frame, labels }: ActionProps) {
  const { signals, replies, book, colorOf } = exampleOf(labels);
  const clash = pairOf(labels.clashEntry ?? "m>t");
  const extra = map(list(labels.serialEntries, "k>t,j>t"), pairOf);
  const serialProgress = grow(frame, SERIAL_AT, SERIAL_AT + 8);
  const isExtra = (wallIndex: number, x: string) => wallIndex === 2 && some(extra, { x });
  const walls = [
    { title: labels.partialTitle, entries: book, stamp: labels.partialStamp, color: HUE.gold, at: 84 },
    { title: labels.clashTitle, entries: [...book, clash], stamp: labels.clashStamp, color: HUE.warn, at: 88 },
    {
      title: labels.serialTitle,
      entries: serialProgress > 0 ? [...book, ...extra] : book,
      stamp: labels.serialStamp,
      color: HUE.teal,
      at: 92,
    },
  ];
  const sweep = Math.floor((frame - SWEEP_FROM) / SWEEP_STEP);
  const scanned = (x: string) => frame > SWEEP_FROM + indexOf(signals, x) * SWEEP_STEP + SWEEP_STEP / 2;
  const renderWallPanel = ({ entries, title, stamp, color, at }: RenderWallPanelInput, index: number) => {
    const countOf = (x: string) => size(filter(entries, { x }));
    const markOf = (x: string) => {
      const whenNoDots = () => ({ text: labels.undefinedMark ?? "↑", color: HUE.warn });
      const whenSingleDot = () => ({ text: labels.definedMark ?? "↓", color: HUE.gold });
      const otherwiseClashing = () => ({ text: labels.clashMark ?? "×", color: HUE.warn });
      return match({ isSeen: scanned(x), n: countOf(x) })
        .with({ isSeen: false }, constant(null))
        .with({ n: 0 }, whenNoDots)
        .with({ n: 1 }, whenSingleDot)
        .otherwise(otherwiseClashing);
    };
    const sweepColumn = sweep >= 0 && sweep < signals.length ? sweep : -1;
    const createWallEntry = (entry: Entry) => ({
      ...entry,
      progress: isExtra(index, entry.x) ? serialProgress : 1,
      tone: match({ isAdded: isExtra(index, entry.x), isClashing: countOf(entry.x) > 1 && scanned(entry.x) })
        .with({ isAdded: true }, whenAdded)
        .with({ isClashing: true }, whenClashing)
        .otherwise(constant(undefined)),
    });
    const wallEntries = map(entries, createWallEntry);
    const verdict = { x: X[index] + (signals.length * CELL) / 2, progress: grow(frame, at, at + 8) };
    const panelKey = title ?? index;
    return (
      <Drawing.Group key={panelKey}>
        <WallSvg
          x={X[index]}
          y={Y}
          cell={CELL}
          signals={signals}
          replies={replies}
          colorOf={colorOf}
          title={title}
          sweep={sweepColumn}
          entries={wallEntries}
          columnMark={markOf}
        />
        <Stamp {...verdict} {...RELATION_SCENE_VERDICT} text={stamp} color={color} />
      </Drawing.Group>
    );
  };

  const wallPanels = map(walls, renderWallPanel);
  return (
    <Drawing.Canvas viewBox={PARTIAL_FUNCTION_VIEW} style={FULL_SIZE}>
      {wallPanels}
    </Drawing.Canvas>
  );
}
