/** The finished colour: three hard steps of sun, and a hard black (or nila) silhouette where a shadow falls. */
export const FOUNDATION_SHADE = /* glsl */ `
  if (daluangFoundation > 0.5) {
    vec3 worldNormal = inverseTransformDirection(normal, viewMatrix);
    float rawFacing = dot(worldNormal, normalize(daluangSunDirection));
    /* A thin leaf lets the sun through: lit on either side, so it never turns black against the light. */
    float facing = mix(rawFacing, abs(rawFacing), daluangThin);
    vec3 base = diffuseColor.rgb;
    vec3 nila = daluangFoundationInks[3];
    vec3 blackInk = daluangFoundationInks[4];
    vec3 halfTurned = base * 0.8;
    /* The shade side keeps its own hue, a touch warmer: a cool tint turned soga lilac, nila turned oker to mud. */
    vec3 shadeSide = base * vec3(0.62, 0.6, 0.55);
    vec3 painted = facing > 0.3 ? base : (facing > 0.0 ? halfTurned : shadeSide);
    float level = smoothstep(0.55, 0.75, worldNormal.y);
    /* A cast shadow lands only on a face turned to the sun; a face turned away already wears its shade side. */
    float inShadow = step(0.5, daluangShadeDepth) * step(0.0, facing);
    /* On a nila field (water) the shadow stays nila, only deeper: black is for ground, floors and decks. */
    vec3 nilaSeen = daluangSeen(nila);
    float isNilaField = step(0.9, dot(normalize(daluangSeen(base) - daluangLightness(base)), normalize(nilaSeen - daluangLightness(nila))));
    /* A nila glaze over the surface's own dark, its family by depth and water (V1, see foundation-glaze.ts). */
    vec3 nilaShadow = daluangGlaze(painted, vDaluangWorld, level, isNilaField);
    /* Mixed (0, the chosen default): black silhouettes, and under buildings a light glaze of the same nila families;
       nila (1) or black (2) to compare. Water stays nila. */
    float isSilhouette = step(0.5, daluangSilhouetteDepth);
    vec3 lightNila = mix(painted, nilaShadow, 0.55);
    vec3 mixedShadow = mix(lightNila, blackInk, isSilhouette);
    vec3 chosenShadow = daluangShadowInk > 1.5 ? blackInk : (daluangShadowInk > 0.5 ? nilaShadow : mixedShadow);
    vec3 castShadow = mix(chosenShadow, nila * 0.45, isNilaField);
    painted = mix(painted, mix(shadeSide, castShadow, level), inShadow);
    /* Grain lines: quiet on walls, where they would crowd the drawing; nila in shadow, never black; fainter when the
       stage is small, so they never outdo the outlines; dim at night, where only the lanterns show them. */
    float metresPerPixel = length(fwidth(vDaluangWorld));
    float lineWeight = mix(0.26, 0.7, level) * mix(1.0, 0.35, smoothstep(0.018, 0.04, metresPerPixel));
    vec3 lineInk = mix(blackInk, nila * 0.6, inShadow);
    painted = mix(painted, lineInk, daluangGrainLine * lineWeight * (1.0 - 0.6 * daluangNight));
    outgoingLight = painted + totalEmissiveRadiance;
  }
`;
