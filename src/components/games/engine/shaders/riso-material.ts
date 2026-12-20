import * as THREE from "three";

/**
 * Lit PBR material with a risograph finish: a rotated halftone screen that
 * darkens shadowed areas, fine paper grain, and (optionally) hairline tile
 * grid lines drawn in world space. Shadows and lights work as usual because
 * the effect is injected into `MeshStandardMaterial` via `onBeforeCompile`.
 */
export interface RisoOptions {
  readonly color: string;
  readonly roughness?: number;
  readonly metalness?: number;
  readonly emissive?: string;
  readonly emissiveIntensity?: number;
  readonly transparent?: boolean;
  readonly opacity?: number;
  /** Halftone strength (0 = plain PBR). */
  readonly halftone?: number;
  /** Ink used for the halftone dots. */
  readonly ink?: string;
  /** Draw tile grid lines (for boards). */
  readonly hasGrid?: boolean;
  readonly gridColor?: string;
}

const UNIFORM_DECLARATIONS = /* glsl */ `
uniform float uRisoStrength;
uniform float uRisoScale;
uniform vec3 uRisoInk;
uniform float uRisoGrid;
uniform vec3 uRisoGridColor;
varying vec3 vRisoWorld;
float risoHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
`;

const PRINT_FINISH = /* glsl */ `
{
  float lum = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114));
  vec2 screen = mat2(0.7071, -0.7071, 0.7071, 0.7071) * (gl_FragCoord.xy / uRisoScale);
  vec2 cell = fract(screen) - 0.5;
  float radius = sqrt(clamp(1.0 - lum * 1.4, 0.0, 1.0)) * 0.55;
  float dots = 1.0 - smoothstep(radius - 0.12, radius + 0.12, length(cell));
  gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * uRisoInk, dots * uRisoStrength);
  gl_FragColor.rgb += (risoHash(gl_FragCoord.xy) - 0.5) * 0.04;
  if (uRisoGrid > 0.5) {
    vec2 g = abs(fract(vRisoWorld.xz + 0.5) - 0.5);
    float edge = min(g.x, g.y);
    float line = 1.0 - smoothstep(0.0, 0.025, edge);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, uRisoGridColor, line * 0.35);
  }
}
`;

/** Each `#include` line of the standard shader that the finish is written next to. */
const injectVertexShader = (vertexShader: string) =>
  vertexShader
    .replace("#include <common>", "#include <common>\nvarying vec3 vRisoWorld;")
    .replace(
      "#include <project_vertex>",
      "#include <project_vertex>\nvRisoWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;"
    );

const injectFragmentShader = (fragmentShader: string) =>
  fragmentShader
    .replace("#include <common>", `#include <common>\n${UNIFORM_DECLARATIONS}`)
    .replace("#include <dithering_fragment>", `${PRINT_FINISH}\n#include <dithering_fragment>`);

export function makeRisoMaterial(options: RisoOptions): THREE.MeshStandardMaterial {
  const { color, roughness = 0.82, metalness = 0.04, emissive = "#000000", emissiveIntensity = 1 } = options;
  const { transparent = false, opacity = 1 } = options;
  const { halftone = 0.32, ink = "#5b4a3a", hasGrid = false, gridColor = "#8a7a62" } = options;
  const surface = { color, roughness, metalness, emissive, emissiveIntensity, transparent, opacity };
  const material = new THREE.MeshStandardMaterial(surface);
  const risoUniforms = {
    uRisoStrength: { value: halftone },
    uRisoScale: { value: 3.2 },
    uRisoInk: { value: new THREE.Color(ink) },
    uRisoGrid: { value: hasGrid ? 1 : 0 },
    uRisoGridColor: { value: new THREE.Color(gridColor) },
  };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, risoUniforms);
    shader.vertexShader = injectVertexShader(shader.vertexShader);
    shader.fragmentShader = injectFragmentShader(shader.fragmentShader);
  };
  material.customProgramCacheKey = () => "logika-riso";
  material.userData.riso = risoUniforms;
  return material;
}
