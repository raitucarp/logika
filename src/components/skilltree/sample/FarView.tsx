"use client";

import React from "react";
import { find, map, reduce } from "lodash-es";
import { PlainButton, Span } from "@/components/ui/Blocks";
import * as Drawing from "@/components/ui/Drawing";
import sampleCopy from "@/data/copy/skilltree-sample.json";
import { arcLine, brushAlong, seedOf } from "./ink-shapes";
import { darkerInk, type InkLevel } from "./ink-level";
import { inkLooks } from "./ink.styles";
import type { RubricMark } from "./InkStamp";
import { FieldSpot, InkStrokes, SampleField } from "./SampleField";
import type { ClusterDot, FarLayout, PlacedCluster } from "./sample-layout-types";
import type { SampleTree } from "./useSampleTree";
import { viewLooks } from "./views.styles";

const { aria, caption } = sampleCopy;
const DOT_RADIUS = 5.5;
const PLAIN_RING = { start: 5, end: 1.4 } as const;
const SAMPLE_RING = { start: 7.5, end: 1.8 } as const;
const FIRST_INK: InkLevel = "pensil-samar";

interface ClusterDrawingProps {
  readonly cluster: PlacedCluster;
  readonly ink: InkLevel;
  readonly chapterInk: (chapterId: string) => InkLevel;
}

/** Where the brush lands on a cluster's ring, and how far round it goes before it lifts. */
const ringSpanOf = (partId: string) => ({ from: (seedOf(partId) % 70) - 35, sweep: 318 });

/** The cluster's wash, its ring drawn in one brush stroke, and one dot per chapter, inked by the chapter's status. */
function ClusterDrawing({ cluster, ink, chapterInk }: ClusterDrawingProps) {
  const { partId, x, y, radius, dots, isSample } = cluster;
  const drawDot = ({ chapterId, x: dotX, y: dotY }: ClusterDot) => {
    const dotClassName = inkLooks.dot({ ink: chapterInk(chapterId) });
    return <Drawing.Circle key={chapterId} cx={dotX} cy={dotY} r={DOT_RADIUS} className={dotClassName} />;
  };
  const chapterDots = map(dots, drawDot);
  const washClassName = viewLooks.clusterWash({ sample: isSample });
  const ringWidths = isSample ? SAMPLE_RING : PLAIN_RING;
  const ring = brushAlong(arcLine(cluster, radius, ringSpanOf(partId)), ringWidths, seedOf(partId));
  return (
    <Drawing.Group>
      <Drawing.Circle cx={x} cy={y} r={radius} className={washClassName} />
      <Drawing.Path d={ring} className={viewLooks.clusterRing({ ink })} />
      {chapterDots}
    </Drawing.Group>
  );
}

interface ClusterButtonProps {
  readonly cluster: PlacedCluster;
  readonly ink: InkLevel;
  readonly rubric: RubricMark;
  readonly onChoose: (partId: string) => void;
}

/** The cluster as a round button, its part's title written underneath. */
function ClusterButton({ cluster, ink, rubric, onChoose }: ClusterButtonProps) {
  const { partId, title, dots } = cluster;
  const choose = () => onChoose(partId);
  const label = `${title}, ${dots.length} ${caption.chapters}`;
  const wordsClassName = viewLooks.clusterWords({ className: inkLooks.words({ ink }) });
  const count = `${dots.length} ${caption.chapters}`;
  return (
    <PlainButton className={viewLooks.clusterButton({ rubric })} label={label} onPress={choose}>
      <Span className={wordsClassName}>
        {title}
        <Span className={viewLooks.clusterCount()}>{count}</Span>
      </Span>
    </PlainButton>
  );
}

interface FarViewProps {
  readonly tree: SampleTree;
  readonly layout: FarLayout;
}

/** Every part of the curriculum as a cluster, the sample's own part ringed in firm ink. */
export function FarView({ tree, layout }: FarViewProps) {
  const { chapterInk, farPath, chosenPart, choosePart } = tree;
  const { size, wordsWidth, isColumn, strokes, clusters } = layout;
  const partInk = (partId: string) => {
    const isPart = (cluster: PlacedCluster) => cluster.partId === partId;
    const cluster = find(clusters, isPart);
    const addDotInk = (ink: InkLevel, { chapterId }: ClusterDot) => darkerInk(ink, chapterInk(chapterId));
    return reduce(cluster?.dots ?? [], addDotInk, FIRST_INK);
  };
  const drawCluster = (cluster: PlacedCluster) => (
    <ClusterDrawing key={cluster.partId} cluster={cluster} ink={partInk(cluster.partId)} chapterInk={chapterInk} />
  );
  const placeButton = (cluster: PlacedCluster) => {
    const { partId, radius } = cluster;
    const isChosen = partId === chosenPart;
    const pathMark: RubricMark = farPath.has(partId) ? "path" : "none";
    const rubric: RubricMark = isChosen ? "chosen" : pathMark;
    const breadth = radius * 2;
    const ink = partInk(partId);
    return (
      <FieldSpot key={partId} point={cluster} size={size} breadth={breadth}>
        <ClusterButton cluster={cluster} ink={ink} rubric={rubric} onChoose={choosePart} />
      </FieldSpot>
    );
  };
  const clusterDrawings = map(clusters, drawCluster);
  const drawing = (
    <Drawing.Group>
      <InkStrokes strokes={strokes} path={farPath} inkOf={partInk} />
      {clusterDrawings}
    </Drawing.Group>
  );
  const clusterButtons = map(clusters, placeButton);
  return (
    <SampleField size={size} wordsWidth={wordsWidth} isColumn={isColumn} label={aria.far} drawing={drawing}>
      {clusterButtons}
    </SampleField>
  );
}
