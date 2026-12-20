import * as THREE from "three";
import { flatMap, map, range } from "lodash-es";
import { addYard, box, frame, hitPlane, standard, type BenchKey } from "./real-line-bench-props";
import { buildRuler } from "./real-line-bench-ruler";
import { addAll } from "@/lib/three-add";
import { BenchRig, BenchSpecification, FLOOR_WIDTH, HALF, label, panel } from "./real-line-bench-panel";
const effects = -0.85;

/**
 * The carpenters' bench by the tongkonan: a plank floor of side m (unit grid when small) on short stilts, panel A
 * (side n) in its front-left corner and panel B in the back-right, the overlap (side p = 2n − m) framed in orange,
 * the two bare corners (side q = m − n) framed in teal, and beside it the measuring panel with batten and ruler.
 */
export function buildBenchScene(scene: THREE.Scene, root: THREE.Group, specification: BenchSpecification): BenchRig {
  const unit = FLOOR_WIDTH / specification.floorSide;
  const panelWidth = specification.panelSide * unit;
  const cornerWidth = (specification.floorSide - specification.panelSide) * unit;
  const overlapWidth = (2 * specification.panelSide - specification.floorSide) * unit;
  addYard(scene, root, effects, HALF);

  const floorMaterial = standard(0xe2c08a, { roughness: 0.8 });
  const floorMesh = box(FLOOR_WIDTH, 0.1, FLOOR_WIDTH, floorMaterial, effects, -0.05, 0);
  floorMesh.userData.key = "floor";
  const seam = standard(0x8a5a32);
  const createGridSeams = (index: number) => [
    box(0.012, 0.004, FLOOR_WIDTH, seam, effects - HALF + index * unit, 0.002, 0),
    box(FLOOR_WIDTH, 0.004, 0.012, seam, effects, 0.002, -HALF + index * unit),
  ];
  const grid = specification.floorSide <= 17 ? flatMap(range(1, specification.floorSide), createGridSeams) : [];

  const first = panel(
    panelWidth,
    effects - HALF + panelWidth / 2,
    HALF - panelWidth / 2,
    0.03,
    "#a8322a",
    "#e8b84a",
    "firstPanel"
  );
  const second = panel(
    panelWidth,
    effects + HALF - panelWidth / 2,
    -HALF + panelWidth / 2,
    0.085,
    "#d9a43a",
    "#a8322a",
    "secondPanel"
  );
  const orange = standard(0xe98a3a, { emissive: 0x7a3a0a, emissiveIntensity: 0.3 });
  const overlapHit = hitPlane(overlapWidth, effects, 0.118, 0, "overlap", 0xe98a3a, 0.35);
  const teal = standard(0x1f7f78);
  const createCorner = ([screenX, size, key]: readonly [-1, -1, "cornerL"] | readonly [1, 1, "cornerR"]) =>
    hitPlane(
      cornerWidth,
      effects + screenX * (HALF - cornerWidth / 2),
      0.006,
      size * (HALF - cornerWidth / 2),
      key,
      0x2a9d8f,
      0.28
    );
  const corners = map(
    [
      [-1, -1, "cornerL"],
      [1, 1, "cornerR"],
    ] as const,
    createCorner
  );
  const frameCorner = ({ position }: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>) =>
    frame(cornerWidth, teal, position.x, 0.012, position.z, 0.018);
  addAll(
    root,
    floorMesh,
    ...grid,
    first.group,
    second.group,
    frame(overlapWidth, orange, effects, 0.12, 0),
    overlapHit,
    ...corners,
    ...map(corners, frameCorner)
  );

  const tagAt = (text: string, x: number, y: number, z: number) => {
    const sprite = label(text);
    sprite.position.set(x, y, z);
    return sprite;
  };
  const tagCorner = ({ position }: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>) =>
    tagAt(specification.tags.corner, position.x, 0.18, position.z);
  const floorLabels = [
    tagAt(specification.tags.floor, effects, 0.06, HALF + 0.22),
    tagAt(specification.tags.panel, effects - HALF + cornerWidth / 2, 0.2, HALF - cornerWidth / 2),
    tagAt(specification.tags.panel, effects + HALF - cornerWidth / 2, 0.26, -HALF + cornerWidth / 2),
    tagAt(specification.tags.overlap, effects, 0.3, 0),
    ...map(corners, tagCorner),
  ];
  const ruler = buildRuler(
    specification.denominator,
    specification.numerator,
    { side: specification.tags.side, low: specification.tags.low, high: specification.tags.high },
    label
  );
  addAll(root, ...floorLabels, ...ruler.meshes);

  const [leftCorner, rightCorner] = corners;
  const glow: Record<BenchKey, THREE.MeshStandardMaterial[]> = {
    floor: [floorMaterial],
    firstPanel: [first.material],
    secondPanel: [second.material],
    overlap: [overlapHit.material],
    cornerL: [leftCorner.material],
    cornerR: [rightCorner.material],
    ...ruler.glow,
  };
  const bounds = new THREE.Box3().setFromPoints([
    new THREE.Vector3(effects - HALF, -0.36, -HALF),
    new THREE.Vector3(effects + HALF, 0.32, HALF + 0.3),
    ...ruler.points,
  ]);
  return {
    targets: [overlapHit, ...corners, first.mesh, second.mesh, floorMesh, ...ruler.targets],
    glow,
    labels: [...floorLabels, ...ruler.labels],
    bounds,
    drops: [first.group, second.group],
  };
}
