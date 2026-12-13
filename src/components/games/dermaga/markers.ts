import * as THREE from "three";
import { find } from "lodash-es";
import { match, P } from "ts-pattern";
import { makeMarker, makeTextSprite } from "../engine";
import type { GamePalette } from "../engine";
import { doorOf } from "./depot";
import { hostOf, rosterText } from "./rules";
import { TALL } from "./tall";
import { sizeText } from "./text";
import type { Crate, World } from "./types";

const TAG_SIZE = 0.32;

export function makeMarkers(palette: GamePalette) {
  const hover = makeMarker(palette.ink, 0.6);
  const select = makeMarker(palette.soga, 0.68);
  const depot = makeMarker(palette.nila, 1.05);
  [hover, select, depot].forEach((m) => (m.visible = false));
  return { hover, select, depot };
}

const crateOf = (w: World, id: number | null) => find(w.crates, (c) => c.id === id && !c.busy);

const placeUnderCrate = (w: World, marker: THREE.Object3D, crate: Crate) => {
  marker.visible = true;
  marker.scale.setScalar(1);
  marker.position.set(crate.group.position.x, 0.15, w.lane.z);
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
          size: TAG_SIZE,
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
  const tag = w.tag.sprite;
  if (tag && crate) {
    sizeText(tag, w.tall ? TALL.size.tag : TAG_SIZE);
    tag.position.set(w.lane.tagX(crate.group.position.x, tag.scale.x), w.lane.tagY + crate.group.position.y, w.lane.z);
  }
  // Portrait numeral rows give way to the label of the same crate.
  w.crates.forEach(({ rows, id }) => {
    if (rows) rows.visible = w.tall && id !== owner;
  });
}

/** Keep hover/selection rings and the crate label in step with the moving belt. */
export function updateMarkers(w: World) {
  const { markers, state } = w;
  const selected = crateOf(w, state.selected);
  const hoverData = state.hovered?.userData ?? {};
  const hoveredCrate = hoverData.role === "crate" ? crateOf(w, hoverData.id as number) : undefined;
  markers.select.visible = false;
  markers.hover.visible = false;
  if (selected) placeUnderCrate(w, markers.select, selected);
  match({ role: hoverData.role, crate: hoveredCrate })
    .with({ crate: P.nonNullable }, ({ crate }) => crate !== selected && placeUnderCrate(w, markers.hover, crate))
    .with({ role: "depot" }, () => {
      const depot = w.depots[hostOf(w.depots, hoverData.index as number)];
      const door = doorOf(depot);
      markers.hover.visible = true;
      markers.hover.scale.setScalar(depot.group.scale.x);
      markers.hover.position.set(door.x, 0.04, door.z + 0.15);
    })
    .otherwise(() => undefined);
  const pickedDepot = state.pickedDepot === null ? null : w.depots[state.pickedDepot];
  const picked = pickedDepot ? doorOf(pickedDepot) : null;
  markers.depot.visible = picked !== null;
  if (pickedDepot && picked) {
    markers.depot.scale.setScalar(pickedDepot.group.scale.x);
    markers.depot.position.set(picked.x, 0.05, picked.z + 0.15);
  }
  updateTag(w, hoveredCrate ?? selected);
}
