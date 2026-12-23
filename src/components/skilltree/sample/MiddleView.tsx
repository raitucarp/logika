"use client";

import React, { useMemo } from "react";
import { filter, includes, map } from "lodash-es";
import { Span } from "@/components/ui/Blocks";
import * as Drawing from "@/components/ui/Drawing";
import sampleCopy from "@/data/copy/skilltree-sample.json";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { abilityIconOf } from "./chapter-icons";
import { ExitList } from "./ExitList";
import { EXIT_HUB } from "./exit-fan";
import type { InkLevel } from "./ink-level";
import { InkStamp, type RubricMark } from "./InkStamp";
import { FieldSpot, InkStrokes, SampleField } from "./SampleField";
import type { ExitTag, MiddleLayout, PlacedStamp } from "./sample-layout-types";
import type { SampleTree } from "./useSampleTree";
import { viewLooks } from "./views.styles";

const { aria, caption } = sampleCopy;
const { status: statusNames } = skilltreeCopy;
const PART_INK: InkLevel = "pensil";
const NO_PATH: ReadonlySet<string> = new Set();
const NO_WORDS: readonly React.ReactNode[] = [];
const STAMP_PLACE = { size: "stamp", side: "right" } as const;
/** Exit words place themselves round their point, so their spot does not centre them. */
const IS_ANCHORED = false;

interface ExitWordsProps {
  readonly exit: ExitTag;
}

/** A part this one feeds, named by its title, with how many links reach it; turned away from the fan's trunk. */
function ExitWords({ exit }: ExitWordsProps) {
  const { title, linkCount, shiftX, shiftY } = exit;
  const count = `${linkCount} ${caption.links}`;
  const wordsStyle = { transform: `translate(${shiftX}%, ${shiftY}%)` };
  return (
    <Drawing.Panel className={viewLooks.exitTag()} style={wordsStyle}>
      {title}
      <Span className={viewLooks.exitCount()}>{count}</Span>
    </Drawing.Panel>
  );
}

interface MiddleViewProps {
  readonly tree: SampleTree;
  readonly layout: MiddleLayout;
}

/** The part's chapters as stamps named by ability, the links between them bundled into brush strokes. */
export function MiddleView({ tree, layout }: MiddleViewProps) {
  const { chapterInk, statusOf, middlePath, chosenChapter, chooseChapter } = tree;
  const { size, wordsWidth, isColumn, stamps, strokes, exits, exitStrokes } = layout;
  const exitPath = useMemo(() => {
    const isFedByChosen = ({ sources }: ExitTag) => includes(sources, chosenChapter);
    const fed = map(filter(exits, isFedByChosen), "partId");
    return chosenChapter ? new Set([chosenChapter, EXIT_HUB, ...fed]) : NO_PATH;
  }, [chosenChapter, exits]);
  const inkOfNode = (nodeId: string) =>
    exitPath.has(nodeId) && nodeId !== chosenChapter ? PART_INK : chapterInk(nodeId);
  const placeStamp = (stamp: PlacedStamp) => {
    const { chapterId, ability, classTitle, outline, skillCount } = stamp;
    const ink = chapterInk(chapterId);
    const pathMark: RubricMark = middlePath.has(chapterId) ? "path" : "none";
    const rubric: RubricMark = chapterId === chosenChapter ? "chosen" : pathMark;
    const choose = () => chooseChapter(chapterId);
    const detail = `${classTitle} · ${skillCount} ${caption.skills}`;
    const label = `${ability}. ${classTitle}. ${statusNames[statusOf(chapterId)]}`;
    const icon = abilityIconOf(chapterId);
    return (
      <FieldSpot key={chapterId} point={stamp} size={size}>
        <InkStamp
          {...STAMP_PLACE}
          outline={outline}
          ink={ink}
          rubric={rubric}
          icon={icon}
          title={ability}
          detail={detail}
          label={label}
          onPress={choose}
        />
      </FieldSpot>
    );
  };
  const placeExit = (exit: ExitTag) => (
    <FieldSpot key={exit.partId} point={exit} size={size} isCentred={IS_ANCHORED}>
      <ExitWords exit={exit} />
    </FieldSpot>
  );
  const drawing = (
    <Drawing.Group>
      <InkStrokes strokes={exitStrokes} path={exitPath} inkOf={inkOfNode} />
      <InkStrokes strokes={strokes} path={middlePath} inkOf={chapterInk} />
    </Drawing.Group>
  );
  const exitWords = isColumn ? NO_WORDS : map(exits, placeExit);
  const exitList = isColumn ? <ExitList exits={exits} lit={exitPath} /> : null;
  const stampButtons = map(stamps, placeStamp);
  return (
    <Drawing.Panel>
      {exitList}
      <SampleField size={size} wordsWidth={wordsWidth} isColumn={isColumn} label={aria.middle} drawing={drawing}>
        {exitWords}
        {stampButtons}
      </SampleField>
    </Drawing.Panel>
  );
}
