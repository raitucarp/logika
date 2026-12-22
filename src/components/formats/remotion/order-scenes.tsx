"use client";

import { map, split, take } from "lodash-es";
import { MiniGraph } from "./prop-scene-graph";
import { grow, type SceneArrow } from "./prop-scene-kit-parts";
import { FULL_SIZE, type ActionProps, type StageLabels } from "./stage-kit";
import { at, loops, STRICT_SCENE, TAXONOMY_SCENE_TAXONOMY_PANEL } from "./order-scenes-helpers";
import * as Drawing from "@/components/ui/Drawing";

interface RenderTaxonomyPanelInput {
  title: string;
  arrows: SceneArrow[];
  stamp: string;
  tone: "gold" | "teal" | "coral";
}

export const ORDER_VIEW = "0 0 880 330";
const stoneIds = ({ stones }: StageLabels) => take(split(stones ?? "", ","), 3);

/** Babak 1: preorder (two stones climb to each other) → partial order (two stones apart) → linear order. */
export function TaxonomyScene({ frame, labels }: ActionProps) {
  const ids = stoneIds(labels);
  const [first, second, third] = ids;
  const panels = [
    {
      title: labels.preorderTitle,
      stamp: labels.preorderStamp,
      tone: "gold" as const,
      arrows: [
        ...loops(ids, grow(frame, 4, 18)),
        at(first, second, grow(frame, 10, 24)),
        at(second, first, grow(frame, 24, 38), "coral"),
        at(first, third, 1),
        at(second, third, 1),
      ],
    },
    {
      title: labels.partialTitle,
      stamp: labels.partialStamp,
      tone: "teal" as const,
      arrows: [
        ...loops(ids, grow(frame, 24, 38)),
        at(first, second, grow(frame, 30, 44)),
        at(first, third, grow(frame, 38, 52)),
      ],
    },
    {
      title: labels.linearTitle,
      stamp: labels.linearStamp,
      tone: "coral" as const,
      arrows: [
        ...loops(ids, grow(frame, 44, 58)),
        at(first, second, grow(frame, 50, 62)),
        at(second, third, grow(frame, 56, 68)),
        at(first, third, grow(frame, 62, 76), "gold"),
      ],
    },
  ];
  const renderTaxonomyPanel = ({ title, arrows, stamp, tone }: RenderTaxonomyPanelInput, index: number) => {
    const taxonomyPanel = {
      uniqueIdentifier: `ord-tax-${index}`,
      x: 30 + index * 290,
      stampOpacity: grow(frame, 70 + index * 10, 82 + index * 10),
    };
    const panelKey = title ?? index;
    return (
      <MiniGraph
        key={panelKey}
        {...taxonomyPanel}
        ids={ids}
        arrows={arrows}
        {...TAXONOMY_SCENE_TAXONOMY_PANEL}
        title={title}
        stamp={stamp}
        stampTone={tone}
      />
    );
  };
  const taxonomyPanels = map(panels, renderTaxonomyPanel);
  return (
    <Drawing.Canvas viewBox={ORDER_VIEW} style={FULL_SIZE}>
      {taxonomyPanels}
    </Drawing.Canvas>
  );
}

/** Babak 3: strict < and non-strict ≤ on the same stones; the loops of Id_A are added and taken away. */
export function StrictScene({ frame, labels }: ActionProps) {
  const ids = stoneIds(labels);
  const [first, second, third] = ids;
  const strictArrows = [
    at(first, second, grow(frame, 4, 18)),
    at(second, third, grow(frame, 10, 24)),
    at(first, third, grow(frame, 16, 30), "gold"),
  ];
  const addProgress = grow(frame, 30, 44);
  const removeProgress = grow(frame, 66, 80);
  const strictMapStampOpacity = grow(frame, 82, 94);
  const looseMap = {
    arrows: [...strictArrows, ...loops(ids, grow(frame, 40, 62))],
    stampOpacity: grow(frame, 82, 94),
  } as const;
  const addGroupTransform = `translate(440, ${120 - 10 * (1 - addProgress)})`;
  const removeGroupTransform = `translate(440, ${200 + 10 * (1 - removeProgress)})`;
  return (
    <Drawing.Canvas viewBox={ORDER_VIEW} style={FULL_SIZE}>
      <MiniGraph
        {...STRICT_SCENE.strictMap}
        ids={ids}
        arrows={strictArrows}
        title={labels.strictTitle}
        stamp={labels.strictStamp}
        stampOpacity={strictMapStampOpacity}
      />
      <MiniGraph
        {...STRICT_SCENE.looseMap}
        ids={ids}
        {...looseMap}
        title={labels.nonStrictTitle}
        stamp={labels.nonStrictStamp}
      />
      <Drawing.Group opacity={addProgress} transform={addGroupTransform}>
        <Drawing.Path {...STRICT_SCENE.addArrow} />
        <Drawing.Text {...STRICT_SCENE.addText}>{labels.addIdTag}</Drawing.Text>
      </Drawing.Group>
      <Drawing.Group opacity={removeProgress} transform={removeGroupTransform}>
        <Drawing.Path {...STRICT_SCENE.removeArrow} />
        <Drawing.Text {...STRICT_SCENE.removeText}>{labels.removeIdTag}</Drawing.Text>
      </Drawing.Group>
    </Drawing.Canvas>
  );
}
