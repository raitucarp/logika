import { createContext, useContext } from "react";

/** Which pillars of the new look a scene tries out; each can be switched on alone to compare it with the old look. */
export interface StyleTrial {
  /** Every colour pulled toward the nearest of a few inks, so painted textures share one palette. */
  readonly hasInkRamp: boolean;
  /** The world drawn on real paper that shows around it, its edges dissolving into fibre and ink. */
  readonly hasPaperEdge: boolean;
  /** One low sun with long, sharp shadows that tell the hour. */
  readonly hasStoryLight: boolean;
  /** Ink lines thick at silhouettes and thin at creases, coloured, gently boiling. */
  readonly hasInkLines: boolean;
  /** Shadows in nila that pool at their edges and granulate like watercolour on bark paper. With the foundation on,
   * it picks nila instead of black ink for cast shadows. */
  readonly hasNilaShade: boolean;
  /** With the foundation on: every cast shadow in black ink, not only those of silhouette casters. */
  readonly hasBlackShadow: boolean;
  /** Fondasi C + B: flat fields of a locked palette in three hard steps of sun, cast shadows as hard silhouettes. */
  readonly hasFoundation: boolean;
  /** With the foundation on: a painted texture stays a material, its light and dark kept on the palette field. */
  readonly hasTextureMaterial: boolean;
  /** With the foundation on: a texture's grooves and grain also drawn as ink lines. */
  readonly hasTextureLines: boolean;
}

export type StylePillar = keyof StyleTrial;

/** The look the site draws today: no pillar switched on. */
export const PLAIN_STYLE: StyleTrial = {
  hasInkRamp: false,
  hasPaperEdge: false,
  hasStoryLight: false,
  hasInkLines: false,
  hasNilaShade: false,
  hasBlackShadow: false,
  hasFoundation: false,
  hasTextureMaterial: false,
  hasTextureLines: false,
};

/** The look chosen from the style trial: every pillar kept. Each can still be switched off to compare. */
export const CHOSEN_STYLE: StyleTrial = {
  hasInkRamp: true,
  hasPaperEdge: true,
  hasStoryLight: true,
  hasInkLines: true,
  hasNilaShade: false,
  hasBlackShadow: false,
  hasFoundation: true,
  hasTextureMaterial: true,
  hasTextureLines: true,
};

export const STYLE_PILLARS: readonly StylePillar[] = [
  "hasInkRamp",
  "hasPaperEdge",
  "hasStoryLight",
  "hasInkLines",
  "hasNilaShade",
  "hasBlackShadow",
  "hasFoundation",
  "hasTextureMaterial",
  "hasTextureLines",
];

export const StyleTrialContext = createContext<StyleTrial>(PLAIN_STYLE);

/** The pillars switched on for the scene being drawn; outside a style trial, none. */
export const useStyleTrial = () => useContext(StyleTrialContext);
