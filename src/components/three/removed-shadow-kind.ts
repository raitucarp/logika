import { PCFSoftShadowMap, type ShadowMapType } from "three";

/** The one part of a shadow map the guard reads; a whole renderer fits, and so does a plain object in a test. */
interface ShadowMapKind {
  readonly type: ShadowMapType;
}

/** A renderer as the guard sees it: only which kind of shadow it will draw. */
export interface ShadowedRenderer {
  readonly shadowMap: ShadowMapKind;
}

/** The state React Three Fiber hands to a Canvas's `onCreated`, cut down to the renderer; the key's name is its own. */
type CreatedStage = Readonly<Record<"gl", ShadowedRenderer>>;

export const REMOVED_SHADOW_KIND_MESSAGE =
  "PCFSoftShadowMap sudah dihapus three.js: pada bayangan pertama ia diganti PCFShadowMap sesudah shader disiapkan, " +
  'sehingga semua shader disusun ulang di layar. Pakai PCFShadowMap; pada <Canvas> tulis shadows="percentage", ' +
  'bukan shadows, shadows={true}, atau shadows="soft".';

/**
 * A built site skips the check: it exists to stop a developer and a test run, and a visitor would rather see one
 * stutter than a stage that never appears. Next.js writes the value in at build time, so the check leaves the bundle.
 */
const isGuarded = () => process.env.NODE_ENV !== "production";

/**
 * three 0.187 no longer draws PCFSoftShadowMap. It says so only at the first shadow pass, then switches to
 * PCFShadowMap, after every shader was prepared for the soft kind, so each one is built again while the visitor
 * watches. Lint bans the constant by name, but React Three Fiber picks it on its own for `<Canvas shadows>`,
 * `shadows="soft"` and any word it does not know, which lint cannot see. Call this once the renderer is configured
 * and before shaders are prepared.
 */
export function refuseRemovedShadowKind({ shadowMap }: ShadowedRenderer): void {
  const isRemovedKind = shadowMap.type === PCFSoftShadowMap;
  if (isGuarded() && isRemovedKind) throw new Error(REMOVED_SHADOW_KIND_MESSAGE);
}

/** For a Canvas's `onCreated`: the renderer has its shadow kind by then, and nothing has been drawn yet. */
export function refuseRemovedShadowKindOnCreated({ gl: renderer }: CreatedStage): void {
  refuseRemovedShadowKind(renderer);
}
