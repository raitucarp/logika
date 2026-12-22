"use client";

import { filter, flatMap, map, range, round } from "lodash-es";
import { fill } from "@/components/formats/labs/inverse-math-text";
import { grow } from "./prop-scene-kit-parts";
import {
  STRONG,
  LIGHT,
  writeNumber,
  writePair,
  type KerinciPair,
} from "@/components/assembly3d/sculpt-kerinci-example";
import { HUE, Line, RATIONAL_VIEW } from "./rational-scene-kit";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import { at, ClassLine, FIRST_LIMIT, SECOND_LIMIT } from "./rational-scene-line-parts";
import { LINE_SCENE } from "./rational-scene-line-looks";
import * as Drawing from "@/components/ui/Drawing";

interface IsInsideWindowInput {
  numerator: number;
  denominator: number;
}

const isInsideWindow = ({ numerator, denominator }: IsInsideWindowInput) =>
  Math.abs(numerator) <= FIRST_LIMIT && Math.abs(denominator) <= SECOND_LIMIT;
/** The class of p inside the window, ordered outward from the origin on both sides. */
const classOf = ({ numerator, denominator }: KerinciPair) => {
  const createOppositeMultiples = (index: number) => [
    { numerator: numerator * index, denominator: denominator * index },
    { numerator: -numerator * index, denominator: -denominator * index },
  ];
  return filter(flatMap(range(1, FIRST_LIMIT + 1), createOppositeMultiples), isInsideWindow);
};

const createGridMark = (index: number) => {
  const renderPeg = (otherIndex: number) => {
    const { x, y } = at({ numerator: otherIndex, denominator: index });
    const zeroPegKey = `${otherIndex},${index}`;
    const zeroPegPath = `M${x - 4} ${y - 4} L${x + 4} ${y + 4} M${x + 4} ${y - 4} L${x - 4} ${y + 4}`;
    const pegKey = `${otherIndex},${index}`;
    return index === 0 ? (
      <path key={zeroPegKey} d={zeroPegPath} {...LINE_SCENE.zeroPeg} />
    ) : (
      <circle key={pegKey} cx={x} cy={y} {...LINE_SCENE.peg} />
    );
  };
  return map(range(-FIRST_LIMIT, FIRST_LIMIT + 1), renderPeg);
};

/**
 * Babak 2: a class is a line. On the pegboard of pairs (the row b = 0 forbidden), the members of [3, 2] light up
 * one by one, ⟨6, 4⟩ and the negative twins ⟨−3, −2⟩, ⟨−6, −4⟩ too, all on one line through the origin; then
 * the class [1, 2] lights its own line.
 */
export function LineScene({ frame, labels }: ActionProps) {
  const strong = classOf(STRONG);
  const light = classOf(LIGHT);
  const litStrong = (index: number) => grow(frame, 18 + index * 8, 24 + index * 8);
  const litLight = (index: number) => grow(frame, 66 + index * 5, 70 + index * 5);
  const gridMarks = flatMap(range(-SECOND_LIMIT, SECOND_LIMIT + 1), createGridMark);
  const renderPair = (pair: IsInsideWindowInput, index: number) => {
    const lightDotKey = `l${index}`;
    const lightDotOpacity = round(litLight(index), 2);
    return (
      <Drawing.Circle
        key={lightDotKey}
        cx={at(pair).x}
        cy={at(pair).y}
        {...LINE_SCENE.lightDot}
        opacity={lightDotOpacity}
      />
    );
  };
  const lightDots = map(light, renderPair);
  const renderStrongDot = (pair: IsInsideWindowInput, index: number) => {
    const brightness = litStrong(index);
    const { x, y } = at(pair);
    const isRight = pair.numerator > 0;
    const labelX = isRight ? x + 12 : x - 12;
    const labelAnchor = isRight ? "start" : "end";
    const strongGroupKey = `s${index}`;
    const strongGroupOpacity = round(brightness, 2);
    const strongTextY = y - 10;
    return (
      <Drawing.Group key={strongGroupKey} opacity={strongGroupOpacity}>
        <Drawing.Circle cx={x} cy={y} {...LINE_SCENE.strongDot} />
        <Line x={labelX} y={strongTextY} text={writePair(pair)} {...LINE_SCENE.strongText} anchor={labelAnchor} />
      </Drawing.Group>
    );
  };
  const strongDots = map(strong, renderStrongDot);
  const boardOpacity = grow(frame, 0, 10);
  const strongLineProgress = grow(frame, 40, 56);
  const lightLineProgress = grow(frame, 80, 96);
  const strongTagOpacity = grow(frame, 40, 50);
  const lightTagOpacity = grow(frame, 80, 90);
  return (
    <Drawing.Canvas viewBox={RATIONAL_VIEW} style={FULL_SIZE}>
      <Drawing.Group opacity={boardOpacity}>
        <Drawing.Rectangle {...LINE_SCENE.zeroBand} />
        <Drawing.Line {...LINE_SCENE.axis} />
        {gridMarks}
        <Line {...LINE_SCENE.axisText} text={labels.axisA} />
        <Line {...LINE_SCENE.zeroText} text={labels.zeroRow} />
        <Line {...LINE_SCENE.verticalText} text={labels.axisB} />
      </Drawing.Group>
      <ClassLine pair={STRONG} color={HUE.gold} progress={strongLineProgress} />
      <ClassLine pair={LIGHT} color={HUE.teal} progress={lightLineProgress} />
      {lightDots}
      {strongDots}
      <Line
        {...LINE_SCENE.strongTag}
        text={fill(labels.strongTag, { a: writeNumber(STRONG.numerator), b: writeNumber(STRONG.denominator) })}
        opacity={strongTagOpacity}
      />
      <Line
        {...LINE_SCENE.lightTag}
        text={fill(labels.lightTag, { a: writeNumber(LIGHT.numerator), b: writeNumber(LIGHT.denominator) })}
        opacity={lightTagOpacity}
      />
    </Drawing.Canvas>
  );
}
