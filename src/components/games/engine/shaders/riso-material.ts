import * as THREE from "three";

/**
 * Lit PBR material with a risograph finish: a rotated halftone screen that
 * darkens shadowed areas, fine paper grain, and (optionally) hairline tile
 * grid lines drawn in world space. Shadows and lights work as usual because
 * the effect is injected into `MeshStandardMaterial` via `onBeforeCompile`.
 */
export interface RisoOptions {
  color: string;
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
  /** Halftone strength (0 = plain PBR). */
  halftone?: number;
  /** Ink used for the halftone dots. */
  ink?: string;
  /** Draw tile grid lines (for boards). */
  grid?: boolean;
  gridColor?: string;
}

const HEADER = /* glsl */ `
uniform float uRisoStrength;
uniform float uRisoScale;
uniform vec3 uRisoInk;
uniform float uRisoGrid;
uniform vec3 uRisoGridColor;
varying vec3 vRisoWorld;
float risoHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
`;

const FRAGMENT = /* glsl */ `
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

export function makeRisoMaterial(opts: RisoOptions): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({
    color: new THREE.Color(opts.color),
    roughness: opts.roughness ?? 0.82,
    metalness: opts.metalness ?? 0.04,
    emissive: new THREE.Color(opts.emissive ?? "#000000"),
    emissiveIntensity: opts.emissiveIntensity ?? 1,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
  });
  const uniforms = {
    uRisoStrength: { value: opts.halftone ?? 0.32 },
    uRisoScale: { value: 3.2 },
    uRisoInk: { value: new THREE.Color(opts.ink ?? "#5b4a3a") },
    uRisoGrid: { value: opts.grid ? 1 : 0 },
    uRisoGridColor: { value: new THREE.Color(opts.gridColor ?? "#8a7a62") },
  };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vRisoWorld;")
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvRisoWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;"
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${HEADER}`)
      .replace("#include <dithering_fragment>", `${FRAGMENT}\n#include <dithering_fragment>`);
  };
  material.customProgramCacheKey = () => "logika-riso";
  material.userData.riso = uniforms;
  return material;
}
