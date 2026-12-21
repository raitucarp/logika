"use client";

import React from "react";
import { FORMAT_SEQUENCE, getSectionUrl } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";
import { chapterConstellation as constellationStyles } from "./ChapterConstellation.styles";
import type { TopicProgress } from "./chapter-progress";
import { map } from "lodash-es";

const { constellationHeading, constellationLead, constellationLabelPrefix, progressMiddle, starFormatsSuffix } =
  pagesCopy.chapter;

const STAR_SPACING = 110;
const SKY_MARGIN = 60;
const SKY_HEIGHT = 210;
const SKY_MIDDLE = 95;
/** Stars rise and fall along the chapter, so the line between them reads as a constellation, not a row. */
const STAR_SWING = 50;
const SWING_STEP = 2.1;
const DIMMEST_STAR = { radius: 4, opacity: 0.35 } as const;
const BRIGHTEST_STAR = { radius: 9, opacity: 1 } as const;
const HALO_RADIUS = 17;
const NUMBER_GAP = 30;
const LINE_WIDTH = 1.5;
const TEXT_MIDDLE = "middle";
const FORMATS_PER_TOPIC = FORMAT_SEQUENCE.length;
/** The stars are links, so the sky is a group of them rather than one picture. */
const SKY_ROLE = "group";

interface PlacedStar extends TopicProgress {
  readonly x: number;
  readonly y: number;
  readonly number: number;
}

const placeStar = (topic: TopicProgress, topicIndex: number): PlacedStar => ({
  ...topic,
  x: SKY_MARGIN + topicIndex * STAR_SPACING,
  y: SKY_MIDDLE + Math.sin(topicIndex * SWING_STEP) * STAR_SWING,
  number: topicIndex + 1,
});

const between = (dimmest: number, brightest: number, share: number) => dimmest + (brightest - dimmest) * share;

interface StarProps {
  readonly star: PlacedStar;
}

/** A topic as a star: brighter with every finished format, gold with a halo once the topic is complete. */
function Star({ star }: StarProps) {
  const { section, x, y, number, share, doneFormats, isComplete } = star;
  const radius = between(DIMMEST_STAR.radius, BRIGHTEST_STAR.radius, share);
  const opacity = between(DIMMEST_STAR.opacity, BRIGHTEST_STAR.opacity, share);
  const starLabel = `${number}. ${section.title}: ${doneFormats} ${progressMiddle} ${FORMATS_PER_TOPIC} ${starFormatsSuffix}`;
  const halo = isComplete ? <circle cx={x} cy={y} r={HALO_RADIUS} className={constellationStyles.halo()} /> : null;
  const numberY = y + NUMBER_GAP;
  return (
    <a href={getSectionUrl(section)} aria-label={starLabel} className={constellationStyles.link()}>
      <title>{starLabel}</title>
      {halo}
      <circle
        cx={x}
        cy={y}
        r={radius}
        opacity={opacity}
        className={constellationStyles.star({ complete: isComplete })}
      />
      <text x={x} y={numberY} textAnchor={TEXT_MIDDLE} className={constellationStyles.name()}>
        {number}
      </text>
    </a>
  );
}

interface StarLineProps {
  readonly from: PlacedStar;
  readonly to: PlacedStar;
}

const StarLine = ({ from, to }: StarLineProps) => (
  <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} strokeWidth={LINE_WIDTH} className={constellationStyles.line()} />
);

interface ChapterConstellationProps {
  readonly chapterTitle: string;
  readonly topics: readonly TopicProgress[];
}

interface ConstellationSkyProps {
  readonly viewBox: string;
  readonly skyLabel: string;
  readonly children: React.ReactNode;
}

/** The section's heading and lead above the sky the stars are drawn in. */
const ConstellationSky = ({ viewBox, skyLabel, children }: ConstellationSkyProps) => (
  <section className={constellationStyles.root()}>
    <h2 className={constellationStyles.heading()}>{constellationHeading}</h2>
    <p className={constellationStyles.lead()}>{constellationLead}</p>
    <svg viewBox={viewBox} role={SKY_ROLE} aria-label={skyLabel} className={constellationStyles.sky()}>
      {children}
    </svg>
  </section>
);

/** The chapter's topics as a constellation that lights up as the reader works through them. */
export function ChapterConstellation({ chapterTitle, topics }: ChapterConstellationProps) {
  const stars = map(topics, placeStar);
  const skyWidth = SKY_MARGIN * 2 + Math.max(0, stars.length - 1) * STAR_SPACING;
  const viewBox = `0 0 ${skyWidth} ${SKY_HEIGHT}`;
  const skyLabel = `${constellationLabelPrefix} ${chapterTitle}`;
  const renderLine = (star: PlacedStar, starIndex: number) =>
    starIndex === 0 ? null : <StarLine key={star.section.id} from={stars[starIndex - 1]} to={star} />;
  const renderStar = (star: PlacedStar) => <Star key={star.section.id} star={star} />;
  const lines = map(stars, renderLine);
  const starMarks = map(stars, renderStar);
  return (
    <ConstellationSky viewBox={viewBox} skyLabel={skyLabel}>
      {lines}
      {starMarks}
    </ConstellationSky>
  );
}
