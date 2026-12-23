"use client";

import React from "react";
import { map } from "lodash-es";
import { DaluangStage } from "@/components/daluang/DaluangStage";
import type { FrameExtent } from "@/components/daluang/FrameFit";
import type { GraphicsQuality } from "@/components/daluang/quality";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import { Paragraph } from "@/components/ui/Blocks";
import harbourCopy from "@/data/copy/harbour-diorama.json";
import { HarbourBoat } from "./HarbourBoat";
import { HarbourCargo } from "./HarbourCargo";
import { HarbourGround } from "./HarbourGround";
import { HarbourLanterns, waterLanternsOf } from "./HarbourLanterns";
import { DIORAMA_LAYOUT } from "./harbour-layout";
import { HarbourPier } from "./HarbourPier";
import { HarbourPorters } from "./HarbourPorters";
import { HarbourWarehouses } from "./HarbourWarehouses";
import { SilhouetteCaster } from "@/components/daluang/SilhouetteCaster";
import { useStyleTrial } from "@/components/daluang/style-trial";

interface HarbourDioramaProps {
  readonly quality?: GraphicsQuality;
}

const { label, still } = harbourCopy;
const VIEW = "isometric";
/** The same true isometric view as the kampung diorama, so every scene of the site shares one camera. */
const CAMERA_POSITION: Place = [10, 10, 10];
/** A little above the deck, between the warehouses and the boat, so the whole harbour sits in the middle. */
const CAMERA_TARGET: Place = [0, 0.25, 0.2];
/** The harbour is wider than the kampung corner, so it stands a little further off. */
const ZOOM = 76;
/** The harbour on screen at zoom 1, sea and boat included: 9.8 by 6.8 units, its middle 3.5% high (measured). */
const EXTENT: FrameExtent = [9.8, 6.8, 0.035];
/** Just below the sea, which lies under the quay: the cut face of the sea block is left out, the water kept. */
const FLOOR = -0.42;
const STAGE_CLASS_NAME = "h-[70vh] min-h-[420px] w-full overflow-hidden rounded-3xl";
/** Fondasi on a phone: a 3:2 sheet shaped to the wide harbour, instead of a tall frame left two thirds empty. */
const FOUNDATION_STAGE_CLASS_NAME =
  "aspect-[3/2] sm:aspect-auto sm:h-[70vh] sm:min-h-[420px] w-full overflow-hidden rounded-3xl";
const STILL_CLASS_NAME = "rounded-3xl border border-ink/10 p-8 text-center";
const STILL_PICTURE = <Paragraph className={STILL_CLASS_NAME}>{still}</Paragraph>;
/**
 * The diorama's sea ends close in front of the pier, where a lantern's true glint (slid toward the viewer by its
 * height) would fall off the water; its glint is drawn as from a lantern held lower, so it lands just before the deck.
 */
const GLINT_HEIGHT = 0.45;
const lowerForGlint = ([x, y, z]: Place): Place => [x, Math.min(y, GLINT_HEIGHT), z];
const WATER_LANTERNS = map(waterLanternsOf(DIORAMA_LAYOUT), lowerForGlint);
const NO_LANTERNS: readonly Place[] = [];

/** Fondasi hangs the game's lanterns in the diorama too, for its night; the old look stays as it was. */
const LitGround = () => {
  const { hasFoundation } = useStyleTrial();
  const glints = hasFoundation ? WATER_LANTERNS : NO_LANTERNS;
  const lanterns = hasFoundation ? <HarbourLanterns layout={DIORAMA_LAYOUT} /> : null;
  return (
    <>
      <HarbourGround lanterns={glints} />
      {lanterns}
    </>
  );
};

/**
 * The stage of Dermaga Rempah before any play: a perahu tied up with crates aboard, the roller belt along the pier,
 * a row of warehouses whose blank signs will name the set each one keeps, and two porters at work.
 */
export function HarbourDiorama({ quality }: HarbourDioramaProps) {
  const { hasFoundation } = useStyleTrial();
  const stageClassName = hasFoundation ? FOUNDATION_STAGE_CLASS_NAME : STAGE_CLASS_NAME;
  return (
    <DaluangStage
      label={label}
      stillPicture={STILL_PICTURE}
      cameraPosition={CAMERA_POSITION}
      cameraTarget={CAMERA_TARGET}
      view={VIEW}
      zoom={ZOOM}
      extent={EXTENT}
      quality={quality}
      floor={FLOOR}
      className={stageClassName}
    >
      <LitGround />
      <HarbourPier />
      <HarbourWarehouses />
      <HarbourBoat />
      <SilhouetteCaster>
        <HarbourCargo />
        <HarbourPorters />
      </SilhouetteCaster>
    </DaluangStage>
  );
}
