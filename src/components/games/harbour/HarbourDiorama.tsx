"use client";

import React from "react";
import { DaluangStage } from "@/components/daluang/DaluangStage";
import type { GraphicsQuality } from "@/components/daluang/quality";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import { Paragraph } from "@/components/ui/Blocks";
import harbourCopy from "@/data/copy/harbour-diorama.json";
import { HarbourBoat } from "./HarbourBoat";
import { HarbourCargo } from "./HarbourCargo";
import { HarbourGround } from "./HarbourGround";
import { HarbourPier } from "./HarbourPier";
import { HarbourPorters } from "./HarbourPorters";
import { HarbourWarehouses } from "./HarbourWarehouses";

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
const STAGE_CLASS_NAME = "h-[70vh] min-h-[420px] w-full overflow-hidden rounded-3xl";
const STILL_CLASS_NAME = "rounded-3xl border border-ink/10 p-8 text-center";
const STILL_PICTURE = <Paragraph className={STILL_CLASS_NAME}>{still}</Paragraph>;

/**
 * The stage of Dermaga Rempah before any play: a perahu tied up with crates aboard, the roller belt along the pier,
 * a row of warehouses whose blank signs will name the set each one keeps, and two porters at work.
 */
export const HarbourDiorama = ({ quality }: HarbourDioramaProps) => (
  <DaluangStage
    label={label}
    stillPicture={STILL_PICTURE}
    cameraPosition={CAMERA_POSITION}
    cameraTarget={CAMERA_TARGET}
    view={VIEW}
    zoom={ZOOM}
    quality={quality}
    className={STAGE_CLASS_NAME}
  >
    <HarbourGround />
    <HarbourPier />
    <HarbourWarehouses />
    <HarbourBoat />
    <HarbourCargo />
    <HarbourPorters />
  </DaluangStage>
);
