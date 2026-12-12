import * as THREE from "three";
import { find } from "lodash-es";
import { match, P } from "ts-pattern";
import { makeMarker, makeTextSprite } from "../engine";
import type { GamePalette } from "../engine";
import { doorOf } from "./depot";
import { LANE_Z } from "./layout";
import { hostOf, rosterText } from "./rules";
import type { Crate, World } from "./types";

export function makeMarkers(palette: GamePalette) {
  const hover = makeMarker(palette.ink, 0.6);
  const select = makeMarker(palette.soga, 0.68);
  const depot = makeMarker(palette.nila, 1.05);
  [hover, select, depot].forEach((m) => (m.visible = false));
  return { hover, select, depot };
}

const crateOf = (w: World, id: number | null) => find(w.crates, (c) => c.id === id && !c.busy);

const placeUnderCrate = (marker: THREE.Object3D, crate: Crate) => {
  marker.visible = true;
  marker.position.set(crate.group.position.x, 0.15, LANE_Z);
};

/** Roster label floating over the hovered (or else the selected) crate. */
function updateTag(w: World, crate: Crate | undefined) {
  const owner = crate?.id ?? null;
  if (w.tag.owner !== owner) {
    w.tag.sprite?.removeFromParent();
    w.tag.sprite?.material.map?.dispose();
    w.tag.sprite?.material.dispose();
    const { palette } = w.stage;
    w.tag.sprite = crate
      ? makeTextSprite(rosterText(crate.items, w.labels, w.labels.emptyCrate), {
          size: 0.32,
          color: palette.paper,
          background: palette.ink,
          border: palette.gold,
        })
      : null;
    if (w.tag.sprite) {
      w.tag.sprite.material.depthTest = false;
      w.tag.sprite.renderOrder = 9;
      w.stage.root.add(w.tag.sprite);
    }
    w.tag.owner = owner;
  }
  if (w.tag.sprite && crate) w.tag.sprite.position.set(crate.group.position.x, 1.45 + crate.group.position.y, LANE_Z);
}

/** Keep hover/selection rings and the crate label in step with the moving belt. */
export function updateMarkers(w: World) {
  const { markers, state } = w;
  const selected = crateOf(w, state.selected);
  const hoverData = state.hovered?.userData ?? {};
  const hoveredCrate = hoverData.role === "crate" ? crateOf(w, hoverData.id as number) : undefined;
  markers.select.visible = false;
  markers.hover.visible = false;
  if (selected) placeUnderCrate(markers.select, selected);
  match({ role: hoverData.role, crate: hoveredCrate })
    .with({ crate: P.nonNullable }, ({ crate }) => crate !== selected && placeUnderCrate(markers.hover, crate))
    .with({ role: "depot" }, () => {
      const door = doorOf(w.depots[hostOf(w.depots, hoverData.index as number)]);
      markers.hover.visible = true;
      markers.hover.position.set(door.x, 0.04, door.z + 0.15);
    })
    .otherwise(() => undefined);
  const picked = state.pickedDepot === null ? null : doorOf(w.depots[state.pickedDepot]);
  markers.depot.visible = picked !== null;
  if (picked) markers.depot.position.set(picked.x, 0.05, picked.z + 0.15);
  updateTag(w, hoveredCrate ?? selected);
}
