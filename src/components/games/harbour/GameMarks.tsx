import React, { type RefObject } from "react";
import { map } from "lodash-es";
import { useStageMotion } from "@/components/daluang/stage-motion";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import * as Scene from "@/components/ui/Scene";
import { destinationPlaceOf } from "./crate-motion";
import { harbourLabels } from "./harbour-labels.styles";
import type { HarbourLayout } from "./harbour-layout";
import { HarbourLabel } from "./HarbourLabel";
import { Burst, Ripple } from "./PaintBursts";
import type { HarbourState, Mark, MarkKind } from "./play/harbour-types";

interface GameMarksProps {
  readonly marks: readonly Mark[];
  readonly layout: HarbourLayout;
  readonly latest: RefObject<HarbourState>;
  readonly labelSize: number;
}

interface Lettering {
  readonly text: string;
  readonly kind: "miss" | "gain" | "join";
}

const SIGN_LIFT = 1.1;
const LETTERING: Readonly<Record<MarkKind, Lettering | null>> = {
  miss: { text: "✗", kind: "miss" },
  gain: { text: "+1", kind: "gain" },
  join: { text: "=", kind: "join" },
  return: null,
  splash: null,
};

const lifted = ([x, y, z]: Place, height: number): Place => [x, y + height, z];

/**
 * What a moment of play leaves behind: a cross where a mistake was made, +1 and gold flakes at a door that took its
 * crate, rings where a crate fell in the sea. With motion turned off only the lettering shows.
 */
export function GameMarks({ marks, layout, latest, labelSize }: GameMarksProps) {
  const isMoving = useStageMotion();
  const renderMark = (mark: Mark) => {
    const place = destinationPlaceOf(layout, mark.place);
    const burst = isMoving ? <Burst mark={mark} place={place} latest={latest} /> : null;
    const ripple = isMoving && mark.kind === "splash" ? <Ripple mark={mark} place={place} latest={latest} /> : null;
    const lettering = LETTERING[mark.kind];
    const markClassName = harbourLabels.mark({ kind: lettering?.kind });
    const label = lettering ? (
      <HarbourLabel place={lifted(place, SIGN_LIFT)} size={labelSize} className={markClassName}>
        {lettering.text}
      </HarbourLabel>
    ) : null;
    return (
      <Scene.Group key={mark.id}>
        {burst}
        {ripple}
        {label}
      </Scene.Group>
    );
  };
  const drawn = map(marks, renderMark);
  return <>{drawn}</>;
}
