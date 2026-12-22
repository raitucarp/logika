"use client";

import React from "react";
import { DaluangStage } from "@/components/daluang/DaluangStage";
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
const STAGE_CLASS_NAME = "h-[70vh] min-h-[420px] w-full overflow-hidden rounded-3xl";
const STILL_CLASS_NAME = "rounded-3xl border border-ink/10 p-8 text-center";
const STILL_PICTURE = <Paragraph className={STILL_CLASS_NAME}>{dioramaStill}</Paragraph>;

/**
 * The benchmark diorama, one proposition told in a corner of a kampung kota: the long shadows say the sun is low in the
 * west, so it is evening, and the yard agrees: the washing comes in and the stove is lit.
 */
export const KampungDiorama = ({ quality }: KampungDioramaProps) => (
  <DaluangStage
    label={dioramaLabel}
    stillPicture={STILL_PICTURE}
    cameraPosition={CAMERA_POSITION}
    cameraTarget={CAMERA_TARGET}
    view={VIEW}
    zoom={ZOOM}
    quality={quality}
    className={STAGE_CLASS_NAME}
  >
    <DioramaHouse />
    <DioramaZinc />
    <DioramaTrim />
    <DioramaGarden />
    <DioramaLamp />
    <DioramaProps />
    <DioramaEvening />
    <DioramaFigure />
    <DioramaLife />
  </DaluangStage>
);
