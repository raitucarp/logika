"use client";

import React from "react";
import { DaluangStage } from "@/components/daluang/DaluangStage";
import type { GraphicsQuality } from "@/components/daluang/quality";
import { Paragraph } from "@/components/ui/Blocks";
import styleSheetCopy from "@/data/copy/style-sheet.json";
import type { Place } from "./DioramaBlock";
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
const ZOOM = 58;
const STAGE_CLASS_NAME = "h-[70vh] min-h-[420px] w-full overflow-hidden rounded-3xl";
const STILL_CLASS_NAME = "rounded-3xl border border-ink/10 p-8 text-center";
const STILL_PICTURE = <Paragraph className={STILL_CLASS_NAME}>{dioramaStill}</Paragraph>;

/** The benchmark diorama: one modelled corner of a kampung kota in Tinta Daluang, seen isometrically. */
export const KampungDiorama = ({ quality }: KampungDioramaProps) => (
  <DaluangStage
    label={dioramaLabel}
    stillPicture={STILL_PICTURE}
    cameraPosition={CAMERA_POSITION}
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
  </DaluangStage>
);
