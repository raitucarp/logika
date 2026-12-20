import * as THREE from "three";

/** Shared time uniform: advance once per frame with `tickFx(deltaSeconds)`. */
const EFFECTS_TIME = { value: 0 };

export function tickEffects(deltaSeconds: number) {
  EFFECTS_TIME.value += deltaSeconds;
}

/**
 * Animated, unlit water: layered sine ripples, soft caustic highlights and a
 * paper-grain dither so it sits with the risograph board.
 */
export function makeWaterMaterial(deep: string, shallow: string, opacity = 0.92) {
  return new THREE.ShaderMaterial({
    transparent: opacity < 1,
    uniforms: {
      uTime: EFFECTS_TIME,
      uDeep: { value: new THREE.Color(deep) },
      uShallow: { value: new THREE.Color(shallow) },
      uOpacity: { value: opacity },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vWorld = world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uDeep;
      uniform vec3 uShallow;
      uniform float uOpacity;
      varying vec3 vWorld;
      void main() {
        vec2 p = vWorld.xz;
        float w = sin(p.x * 1.7 + uTime * 1.3) * 0.5 + sin(p.y * 2.3 - uTime * 0.9) * 0.5;
        w += sin((p.x + p.y) * 3.1 + uTime * 2.0) * 0.25;
        float crest = smoothstep(0.55, 0.95, w * 0.5 + 0.5);
        vec3 col = mix(uDeep, uShallow, 0.35 + 0.35 * w);
        col = mix(col, vec3(0.97, 0.94, 0.86), crest * 0.35);
        float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
        col += (grain - 0.5) * 0.035;
        gl_FragColor = vec4(col, uOpacity);
      }
    `,
  });
}

/**
 * Pulsing ring used to highlight a selected or targetable tile/object.
 * Use on a flat `RingGeometry` lying on the ground (rotate -PI/2 on X).
 */
export function makePulseMaterial(color: string) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: EFFECTS_TIME, uColor: { value: new THREE.Color(color) } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      varying vec2 vUv;
      void main() {
        float pulse = 0.55 + 0.45 * sin(uTime * 4.0);
        float band = smoothstep(0.0, 0.25, vUv.x) * (1.0 - smoothstep(0.75, 1.0, vUv.x));
        gl_FragColor = vec4(uColor, band * pulse);
      }
    `,
  });
}

/** Soft vertical glow beam (e.g. a goal marker or a sluice of light). */
export function makeBeamMaterial(color: string) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uTime: EFFECTS_TIME, uColor: { value: new THREE.Color(color) } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      varying vec2 vUv;
      void main() {
        float fade = (1.0 - vUv.y) * (0.6 + 0.4 * sin(uTime * 2.0 + vUv.y * 6.0));
        gl_FragColor = vec4(uColor, fade * 0.45);
      }
    `,
  });
}
