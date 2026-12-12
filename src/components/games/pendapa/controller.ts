import type * as THREE from "three";
import { P, match } from "ts-pattern";
import type { createArgue } from "./argue";
import type { createCourier } from "./courier";
import { GONG, GRAND, MAT, SLOTS, STATION_AT } from "./layout";
import type { Ctx, Outcome } from "./outcome";
import { objectById } from "./rules";
import { sameTarget, type Target } from "./state";
import type { Tasks } from "./tasks";
import type { Labels } from "./types";

interface Deps {
  ctx: Ctx;
  out: Outcome;
  tasks: Tasks;
  courier: ReturnType<typeof createCourier>;
  argue: ReturnType<typeof createArgue>;
}

const stationNote = (labels: Labels) => ({
  kiri: labels.hoverKiri,
  kanan: labels.hoverKanan,
  both: labels.hoverBench,
  tolak: labels.hoverTolak,
  terima: labels.hoverTerima,
});

/** Routes clicks to the right action and shows hover help (long explanations live here, not in toasts). */
export function createController({ ctx, out, tasks, courier, argue }: Deps) {
  const { spec, labels, scene, state } = ctx;

  const tap = (t: Target | null) => {
    if (state.done) return;
    match(t ?? {})
      .with({ token: P.string }, ({ token }) => courier.tapToken(token))
      .with({ basket: P.string }, ({ basket }) => courier.tapBasket(basket))
      .with({ station: P.string }, ({ station }) => courier.tapStation(station))
      .with({ tile: P.string }, ({ tile }) => argue.tapTile(tile))
      .with({ slot: P.number }, ({ slot }) => argue.tapSlot(slot))
      .with({ gong: true }, () => argue.tapGong())
      .otherwise(() => undefined);
  };

  const noteOf = (t: Target): string | null =>
    match(t)
      .with({ token: P.string }, ({ token }) => objectById(spec, token)?.note ?? null)
      .with({ basket: P.string }, ({ basket }) => (basket === "small" ? labels.hoverSmall : labels.hoverBig))
      .with({ station: P.string }, ({ station }) => stationNote(labels)[station])
      .with({ tile: P.string }, ({ tile }) => argue.tileNote(tile))
      .with({ gong: true }, () => labels.hoverGong)
      .with({ grand: true }, () => labels.hoverGrand)
      .otherwise(() => null);

  const where = (t: Target): THREE.Vector3 | null =>
    match(t)
      .with({ token: P.string }, ({ token }) => scene.tray.find((x) => x.group.userData.token === token)?.group.position ?? null)
      .with({ basket: P.string }, () => MAT)
      .with({ station: P.string }, ({ station }) => STATION_AT[station])
      .with({ tile: P.string }, ({ tile }) => scene.tiles.get(tile)?.group.position ?? null)
      .with({ slot: P.number }, ({ slot }) => SLOTS[slot] ?? null)
      .with({ gong: true }, () => GONG)
      .with({ grand: true }, () => GRAND)
      .otherwise(() => null);

  const placeMarker = () => {
    const at = state.hover ? where(state.hover) : null;
    scene.hover.visible = !!at && !state.done;
    if (at) scene.hover.position.set(at.x, 0.1, at.z);
    const big = !!state.hover?.station || !!state.hover?.basket || !!state.hover?.grand;
    scene.hover.scale.setScalar(big ? 1.7 : 1);
  };

  /** Hover moves the marker; reaching something new explains it (unless feedback is still showing). */
  const hoverAt = (t: Target | null) => {
    if (sameTarget(t, state.hover) || (!t && !state.hover)) return;
    state.hover = t;
    placeMarker();
    const note = t ? noteOf(t) : null;
    if (note && !state.busy && state.elapsed >= state.quietUntil) {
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
