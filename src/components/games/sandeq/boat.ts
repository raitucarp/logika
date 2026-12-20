import * as THREE from "three";
import { constant, map } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { type Plan } from "./plan";
import { DECK_Y, SIZE, screenY, size } from "./plan-sizes";
import { hitBox, scaledLabel } from "./sprites";
import type { BoatSpecification } from "./types";
import { addAll } from "@/lib/three-add";
import { BAMBOO, hullGeometry, sailGeometry, WOOD } from "./boat-helpers";

interface SetPositionYInput {
  crate: THREE.Mesh<THREE.ExtrudeGeometry, THREE.MeshStandardMaterial>;
  look: string;
}
export type CrateLook = "plain" | "hot" | "used" | "lit";

export function makeBoat(boat: BoatSpecification, texts: string[], plan: Plan, palette: GamePalette) {
  const { paper, inkSoft, paperDeep, gold, sage, clay } = palette;
  const { centerX1, zBoat, signScreenY, cellAt, yLabel, deltaX, age, rows, deltaZ } = plan;
  const { more } = boat;
  const crateCount = texts.length;
  const { length: hullLength, spread, mast: mastShape, sail: sailShape } = plan.hull;
  const ink = palette[boat.hull];
  const group = new THREE.Group();
  group.position.set(centerX1, 0, zBoat);
  const body = new THREE.Group();
  const hull = shadowed(
    new THREE.Mesh(
      hullGeometry(hullLength, 0.3 + spread, DECK_Y - 0.06),
      makeRisoMaterial({ color: paper, halftone: 0.35 })
    )
  );
  hull.position.y = 0.04;
  const band = shadowed(
    new THREE.Mesh(
      hullGeometry(hullLength * 0.96, 0.31 + spread, 0.06),
      makeRisoMaterial({ color: ink, halftone: 0.3 })
    )
  );
  band.position.y = DECK_Y - 0.05;
  const bamboo = makeRisoMaterial({ color: BAMBOO, halftone: 0.3 });
  const createMesh = (side: number) => {
    const mesh = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, hullLength * 0.82, 8), bamboo));
    mesh.rotation.z = Math.PI / 2;
    mesh.position.set(0, 0.06, side * (0.66 + spread));
    return mesh;
  };
  const floats = map([1, -1], createMesh);
  const createBeam = (lengthFraction: number) => {
    const mesh = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.42 + 2 * spread, 6), bamboo));
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(lengthFraction * hullLength, DECK_Y + 0.02, 0);
    return mesh;
  };
  const beams = map([-0.28, 0.22], createBeam);
  const mast = shadowed(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.05, mastShape.height, 8),
      makeRisoMaterial({ color: WOOD, halftone: 0.3 })
    )
  );
  mast.position.set(mastShape.x, DECK_Y + mastShape.height / 2, mastShape.z);
  const sailMaterial = makeRisoMaterial({ color: paper, halftone: 0.15, transparent: true, opacity: 0.8 });
  sailMaterial.side = THREE.DoubleSide;
  const sail = new THREE.Mesh(sailGeometry(sailShape.width, sailShape.height), sailMaterial);
  sail.position.set(mastShape.x, DECK_Y + 0.25, sailShape.z);
  const stripe = new THREE.Mesh(
    new THREE.PlaneGeometry(sailShape.width * 0.85, 0.1),
    makeRisoMaterial({ color: ink, halftone: 0.2 })
  );
  stripe.material.side = THREE.DoubleSide;
  stripe.position.set(sailShape.width * 0.44, sailShape.height * 0.42, 0.01);
  addAll(sail, stripe);
  addAll(body, hull, band, ...floats, ...beams, mast, sail);

  const style = { color: palette.ink, background: paper, border: ink, size: SIZE.sign };
  const name = scaledLabel(boat.name, style, plan.textScale);
  name.position.set(plan.hull.signX(name.scale.x), (signScreenY + size * zBoat) / screenY, 0);

  const crateMaterial = (isGhost: boolean) =>
    makeRisoMaterial({
      color: isGhost ? inkSoft : paperDeep,
      halftone: 0.35,
      transparent: isGhost,
      opacity: isGhost ? 0.35 : 1,
    });
  const createCrate = (text: string, index: number) => {
    const isGhost = (more === "both" && index === 0) || (!!more && index === crateCount - 1);
    const at = cellAt(index, crateCount);
    const cell = new THREE.Group();
    cell.position.set(at.x, 0, at.z);
    const crate = makeBlock(0.36, 0.26, 0.36, { color: paperDeep, halftone: 0.35 }, 0.04);
    crate.material = crateMaterial(isGhost);
    crate.position.y = DECK_Y;
    const tag = scaledLabel(
      text,
      { color: isGhost ? inkSoft : palette.ink, background: paper, border: isGhost ? paperDeep : ink, size: SIZE.text },
      plan.textScale
    );
    tag.position.y = yLabel;
    addAll(cell, crate, tag);
    if (!isGhost)
      pickable(cell, { cargo: more === "both" ? index - 1 : index }).add(
        hitBox(deltaX - 0.04, yLabel + age / 2 / screenY, rows > 1 ? deltaZ - 0.04 : 0.7)
      );
    return { cell, crate, isGhost, material: crate.material, look: "plain" };
  };
  const crates = map(texts, createCrate);
  addAll(group, body, name, ...map(crates, "cell"));

  const setLook = (cargo: number, look: CrateLook) => {
    const crate = crates[more === "both" ? cargo + 1 : cargo];
    if (!crate || crate.isGhost || crate.look === look) return;
    crate.look = look;
    crate.material.color.set(
      match(look)
        .with("used", constant(gold))
        .with("lit", constant(sage))
        .with("hot", constant(clay))
        .otherwise(constant(paperDeep))
    );
  };

  const tick = (elapsed: number) => {
    body.rotation.z = Math.sin(elapsed * 0.9) * 0.006;
    sail.rotation.y = Math.sin(elapsed * 0.7) * 0.06;
    const setPositionY = ({ crate, look }: SetPositionYInput, index: number) =>
      (crate.position.y =
        DECK_Y + (look === "hot" || look === "lit" ? 0.06 + Math.sin(elapsed * 6 + index) * 0.02 : 0));
    crates.forEach(setPositionY);
  };

  return { group, setLook, tick, len: hullLength };
}

export type Boat = ReturnType<typeof makeBoat>;
