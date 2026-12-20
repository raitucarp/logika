import * as THREE from "three";
import { constant, find } from "lodash-es";
import { match, P } from "ts-pattern";
import { makeMarker, makeTextSprite } from "../engine";
import type { GamePalette } from "../engine";
import { doorOf } from "./depot";
import { hostOf, rosterText } from "./rules";
import { LANE } from "./lane";
import { PLAN, insideX } from "./plan";
import { sizeText } from "./text";
import type { Crate, World } from "./types";

interface WhenWithCrateInput {
  crate: Crate;
}

const setMeshVisible = (mesh: THREE.Mesh<THREE.RingGeometry, THREE.ShaderMaterial>) => (mesh.visible = false);


export function makeMarkers(palette: GamePalette) {
  const { ink, soga, nila } = palette;
  const hover = makeMarker(ink, 0.6);
  const select = makeMarker(soga, 0.68);
  const depot = makeMarker(nila, 1.05);
  [hover, select, depot].forEach(setMeshVisible);
  return { hover, select, depot };
}

const crateOf = (world: World, id: number | null) => {
  const isRequestedCrate = (crate: Crate) => crate.id === id && !crate.isBusy;
  return find(world.crates, isRequestedCrate);
};

const placeUnderCrate = (marker: THREE.Object3D, { group }: Crate) => {
  const { scale, position } = marker;
  marker.visible = true;
  scale.setScalar(1);
  position.set(group.position.x, 0.15, LANE.z);
};

/** Roster label floating over the hovered (or else the selected) crate. */
function updateTag(world: World, crate: Crate | undefined) {
  const { stage, labels } = world;
  const owner = crate?.id ?? null;
  if (world.tag.owner !== owner) {
    world.tag.sprite?.removeFromParent();
    world.tag.sprite?.material.map?.dispose();
    world.tag.sprite?.material.dispose();
    const { palette } = stage;
    world.tag.sprite = crate
      ? makeTextSprite(rosterText(crate.items, labels, labels.emptyCrate), {
          size: PLAN.size.tag,
          color: palette.paper,
          background: palette.ink,
          border: palette.gold,
        })
      : null;
    if (world.tag.sprite) {
      world.tag.sprite.material.depthTest = false;
      world.tag.sprite.renderOrder = 9;
      stage.root.add(world.tag.sprite);
    }
    world.tag.owner = owner;
  }
  const tag = world.tag.sprite;
  if (tag && crate) {
    sizeText(tag, PLAN.size.tag * world.plan.textFactor);
    tag.position.set(insideX(crate.group.position.x, tag.scale.x), LANE.tagY + crate.group.position.y, LANE.z);
  }
  const hideOwnerRows = ({ rows, id }: Crate) => {
    if (rows) rows.visible = id !== owner;
  };
  // Numeral rows give way to the label of the same crate.
  world.crates.forEach(hideOwnerRows);
}

/** Keep hover/selection rings and the crate label in step with the moving belt. */
export function updateMarkers(world: World) {
  const { markers, state, depots } = world;
  const selected = crateOf(world, state.selected);
  const hoverData = state.hovered?.userData ?? {};
  const hoveredCrate = hoverData.role === "crate" ? crateOf(world, hoverData.id) : undefined;
  markers.select.visible = false;
  markers.hover.visible = false;
  if (selected) placeUnderCrate(markers.select, selected);
  const whenWithCrate = ({ crate }: WhenWithCrateInput) => crate !== selected && placeUnderCrate(markers.hover, crate);
  const whenDepot = () => {
    const depot = depots[hostOf(depots, hoverData.index)];
    const door = doorOf(depot);
    markers.hover.visible = true;
    markers.hover.scale.setScalar(depot.group.scale.x);
    markers.hover.position.set(door.x, 0.04, door.z + 0.15);
  };
  match({ role: hoverData.role, crate: hoveredCrate })
    .with({ crate: P.nonNullable }, whenWithCrate)
    .with({ role: "depot" }, whenDepot)
    .otherwise(constant(undefined));
  const pickedDepot = state.pickedDepot === null ? null : depots[state.pickedDepot];
  const picked = pickedDepot ? doorOf(pickedDepot) : null;
  markers.depot.visible = picked !== null;
  if (pickedDepot && picked) {
    markers.depot.scale.setScalar(pickedDepot.group.scale.x);
    markers.depot.position.set(picked.x, 0.05, picked.z + 0.15);
  }
  updateTag(world, hoveredCrate ?? selected);
}
