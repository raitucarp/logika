import type * as THREE from "three";
import { P, match } from "ts-pattern";
import type { createArgue } from "./argue";
import type { createCourier } from "./courier";
import type { Ctx, Outcome } from "./outcome";
import { objectById } from "./rules";
import { sameTarget, type Target } from "./state";
import type { Tasks } from "./tasks";
import type { Labels } from "./types";

interface Deps {
  readonly ctx: Ctx;
  readonly out: Outcome;
  readonly tasks: Tasks;
  readonly courier: ReturnType<typeof createCourier>;
  readonly argue: ReturnType<typeof createArgue>;
}

const stationNote = ({ hoverKiri, hoverKanan, hoverBench, hoverTolak, hoverTerima }: Labels) => ({
  kiri: hoverKiri,
  kanan: hoverKanan,
  both: hoverBench,
  tolak: hoverTolak,
  terima: hoverTerima,
});

/** Routes clicks to the right action and shows hover help (long explanations live here, not in toasts). */
export function createController({ ctx, out, tasks, courier, argue }: Deps) {
  const { spec, labels, scene, state } = ctx;

  const tap = (target: Target | null) => {
    if (state.isDone) return;
    match(target ?? {})
      .with({ token: P.string }, ({ token }) => courier.tapToken(token))
      .with({ basket: P.string }, ({ basket }) => courier.tapBasket(basket))
      .with({ station: P.string }, ({ station }) => courier.tapStation(station))
      .with({ tile: P.string }, ({ tile }) => argue.tapTile(tile))
      .with({ slot: P.number }, ({ slot }) => argue.tapSlot(slot))
      .with({ gong: true }, () => argue.tapGong())
      .otherwise(() => undefined);
  };

  const noteOf = (target: Target): string | null =>
    match(target)
      .with({ token: P.string }, ({ token }) => objectById(spec, token)?.note ?? null)
      .with({ basket: P.string }, ({ basket }) => (basket === "small" ? labels.hoverSmall : labels.hoverBig))
      .with({ station: P.string }, ({ station }) => stationNote(labels)[station])
      .with({ tile: P.string }, ({ tile }) => argue.tileNote(tile))
      .with({ gong: true }, () => labels.hoverGong)
      .with({ grand: true }, () => labels.hoverGrand)
      .otherwise(() => null);

  const where = (target: Target): THREE.Vector3 | null =>
    match(target)
      .with({ token: P.string }, ({ token }) => scene.tray.find(({ group }) => group.userData.token === token)?.group.position ?? null)
      .with({ basket: P.string }, () => scene.spots.mat)
      .with({ station: P.string }, ({ station }) => scene.spots.station[station])
      .with({ tile: P.string }, ({ tile }) => scene.tiles.get(tile)?.group.position ?? null)
      .with({ slot: P.number }, ({ slot }) => scene.spots.slots[slot] ?? null)
      .with({ gong: true }, () => scene.spots.gong)
      .with({ grand: true }, () => scene.spots.grand)
      .otherwise(() => null);

  const placeMarker = () => {
    const at = state.hover ? where(state.hover) : null;
    scene.hover.visible = !!at && !state.isDone;
    if (at) scene.hover.position.set(at.x, 0.1, at.z);
    const isBig = !!state.hover?.station || !!state.hover?.basket || !!state.hover?.grand;
    scene.hover.scale.setScalar(isBig ? 1.7 : 1);
  };

  /** Hover moves the marker; reaching something new explains it (unless feedback is still showing). */
  const hoverAt = (target: Target | null) => {
    if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
    state.hover = target;
    placeMarker();
    const note = target ? noteOf(target) : null;
    if (note && !state.isBusy && state.elapsed >= state.quietUntil) {
      out.toast(note);
      state.quietUntil = state.elapsed + 0.6;
    }
  };

  /** Puts the held tray token back. */
  const drop = () => {
    state.holding = null;
    tasks.refresh();
    out.hud();
  };

  return { tap, hoverAt, placeMarker, drop };
}

export type Controller = ReturnType<typeof createController>;
