/**
 * Fondasi C + B: a cast shadow is black only where something with a shape of its own throws it (a banana leaf, a
 * person, cloth on the line, a post); the shadow of a building or a roof is a light nila wash, so what stands under it
 * still reads. A second sun, giving no light, sees only those marked things, and the surface tells its shadow apart.
 */

/** The layer a silhouette caster is drawn on, besides the layer every object is drawn on. */
export const SILHOUETTE_LAYER = 1;
/** The second sun's shadow strength: a hair under full, which is how a surface tells its shadow from the sun's. */
export const SILHOUETTE_SHADOW_INTENSITY = 0.999;
const SILHOUETTE_TELL = 0.9995;

/** The cast-shadow inks: a mix of black silhouettes and light nila, nila everywhere, or black everywhere. */
export const SHADOW_INKS = { mixed: 0, nila: 1, black: 2 } as const;

/** Declared beside the banded shadow: how deep this point lies in a silhouette's shadow. */
export const SILHOUETTE_FUNCTIONS = /* glsl */ `
  float daluangSilhouetteDepth = 0.0;
  bool daluangIsSilhouetteSun(float intensity) { return intensity < ${SILHOUETTE_TELL}; }
`;
