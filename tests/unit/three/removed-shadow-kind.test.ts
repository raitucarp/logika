import { afterEach, describe, expect, it, vi } from "vitest";
import { BasicShadowMap, PCFShadowMap, PCFSoftShadowMap, VSMShadowMap, type ShadowMapType } from "three";
import {
  REMOVED_SHADOW_KIND_MESSAGE,
  refuseRemovedShadowKind,
  refuseRemovedShadowKindOnCreated,
  type ShadowedRenderer,
} from "@/components/three/removed-shadow-kind";

/** The guard reads one field, so a plain object stands in for a renderer and the test needs no WebGL or DOM. */
const rendererDrawing = (type: ShadowMapType): ShadowedRenderer => ({ shadowMap: { type } });

/** What the guard does with a renderer that draws this kind, wrapped so `expect` can watch it throw. */
const guardRendererDrawing = (type: ShadowMapType) => () => refuseRemovedShadowKind(rendererDrawing(type));

/** The same, through the Canvas `onCreated` entrance. */
const guardCanvasDrawing = (type: ShadowMapType) => () =>
  refuseRemovedShadowKindOnCreated({ gl: rendererDrawing(type) });

const KEPT_KINDS: readonly ShadowMapType[] = [PCFShadowMap, BasicShadowMap, VSMShadowMap];

afterEach(vi.unstubAllEnvs);

describe("refuseRemovedShadowKind", () => {
  it("throws for PCFSoftShadowMap, naming the kind to use instead", () => {
    expect(guardRendererDrawing(PCFSoftShadowMap)).toThrow(REMOVED_SHADOW_KIND_MESSAGE);
    expect(REMOVED_SHADOW_KIND_MESSAGE).toContain("PCFShadowMap");
  });

  it("lets PCFShadowMap through", () => {
    expect(guardRendererDrawing(PCFShadowMap)).not.toThrow();
  });

  it.each(KEPT_KINDS)("lets shadow kind %i through", (type) => {
    expect(guardRendererDrawing(type)).not.toThrow();
  });

  it("throws through the Canvas onCreated entrance too", () => {
    expect(guardCanvasDrawing(PCFSoftShadowMap)).toThrow(REMOVED_SHADOW_KIND_MESSAGE);
    expect(guardCanvasDrawing(PCFShadowMap)).not.toThrow();
  });

  it("stays silent in a built site, where only the end-to-end warning check remains", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(guardRendererDrawing(PCFSoftShadowMap)).not.toThrow();
  });
});
