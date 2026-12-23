"use client";

import React from "react";
import { DaluangStage } from "@/components/daluang/DaluangStage";
import type { FrameExtent } from "@/components/daluang/FrameFit";
import { useStyleTrial } from "@/components/daluang/style-trial";
import type { GraphicsQuality } from "@/components/daluang/quality";
import { Paragraph } from "@/components/ui/Blocks";
import styleSheetCopy from "@/data/copy/style-sheet.json";
import type { Place } from "./DioramaBlock";
import { DioramaEvening } from "./DioramaEvening";
import { DioramaFigure } from "./DioramaFigure";
import { DioramaLife } from "./DioramaLife";
import { DioramaGarden } from "./DioramaGarden";
import { DioramaHouse } from "./DioramaHouse";
import { DioramaLamp } from "./DioramaLamp";
import { DioramaProps } from "./DioramaProps";
import { DioramaTrim } from "./DioramaTrim";
import { DioramaZinc } from "./DioramaZinc";
import { SilhouetteCaster } from "@/components/daluang/SilhouetteCaster";

interface KampungDioramaProps {
  readonly quality?: GraphicsQuality;
}

const { dioramaLabel, dioramaStill } = styleSheetCopy;
const VIEW = "isometric";
/** A true isometric view: equal along every axis, looking down at about 35 degrees. */
const CAMERA_POSITION: Place = [10, 10, 10];
/** The house stands tall at the back, so the camera looks a little above the ground to centre the corner. */
const CAMERA_TARGET: Place = [0, 1.1, 0];
/** Close enough that the corner fills most of the frame, with only a margin of paper around it. */
const ZOOM = 74;
/** The kampung on screen at zoom 1, smoke and swallows included (measured): 9.5 by 8.1 units, its middle 4.5% high. */
const EXTENT: FrameExtent = [9.5, 8.1, 0.045];
const STAGE_CLASS_NAME = "h-[70vh] min-h-[420px] w-full overflow-hidden rounded-3xl";
/** Fondasi: a 16:10 sheet, so the kampung can fill more of it; on a phone a 5:4 sheet, shaped to the scene. */
const FOUNDATION_STAGE_CLASS_NAME =
  "aspect-[5/4] sm:aspect-[16/10] max-h-[85vh] sm:min-h-[420px] w-full overflow-hidden rounded-3xl";
const STILL_CLASS_NAME = "rounded-3xl border border-ink/10 p-8 text-center";
const STILL_PICTURE = <Paragraph className={STILL_CLASS_NAME}>{dioramaStill}</Paragraph>;

/**
 * The benchmark diorama, one proposition told in a corner of a kampung kota: the long shadows say the sun is low in the
 * west, so it is evening, and the yard agrees: the washing comes in and the stove is lit.
 */
export function KampungDiorama({ quality }: KampungDioramaProps) {
  const { hasFoundation } = useStyleTrial();
  const stageClassName = hasFoundation ? FOUNDATION_STAGE_CLASS_NAME : STAGE_CLASS_NAME;
  return (
    <DaluangStage
      label={dioramaLabel}
      stillPicture={STILL_PICTURE}
      cameraPosition={CAMERA_POSITION}
      cameraTarget={CAMERA_TARGET}
      view={VIEW}
      zoom={ZOOM}
      extent={EXTENT}
      quality={quality}
      className={stageClassName}
    >
      <DioramaHouse />
      <DioramaZinc />
      <DioramaTrim />
      <DioramaGarden />
      <SilhouetteCaster>
        <DioramaLamp />
        <DioramaEvening />
        <DioramaFigure />
      </SilhouetteCaster>
      <DioramaProps />
      <DioramaLife />
    </DaluangStage>
  );
}
