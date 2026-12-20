import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { placeObject, type ObjectionMaterials } from "./sculpt-objection-materials";

const BOARD_X = [-0.5, 0, 0.5];
const BOARD_Y = 0.6;

/** Carved-look glyph: dark ink on a cream panel. */
function glyphMaterial(glyph: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 176;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#f3e6c8";
    context.fillRect(0, 0, 256, 176);
    context.strokeStyle = "#8a5a2b";
    context.lineWidth = 8;
    context.strokeRect(8, 8, 240, 160);
    context.fillStyle = "#3b2414";
    context.font = "bold 78px Georgia, serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(glyph, 128, 92);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.7 });
}

/**
 * Part 4: three name boards in a row (⟨x, y⟩ · ∈ · R) and a gold rope over them. Without the rope
 * the boards are only three names; the rope is the predicate that claims they stand in a relation.
 */
export function makeNameBoards(materials: ObjectionMaterials, glyphs: string[]) {
  const { darkTeak, teak, gold, rope } = materials;
  const group = new THREE.Group();
  group.add(placeObject(new THREE.BoxGeometry(1.5, 0.05, 0.32), darkTeak, 0, 0.025, 0));
  const postGeometry = new THREE.CylinderGeometry(0.025, 0.03, BOARD_Y, 10);
  const boardGeometry = new THREE.BoxGeometry(0.4, 0.29, 0.04);
  const faceGeometry = new THREE.PlaneGeometry(0.36, 0.25);
  const placeNameBoard = (x: number, index: number) => {
    group.add(
      placeObject(postGeometry, teak, x, BOARD_Y / 2 + 0.05, -0.03),
      placeObject(boardGeometry, index === 1 ? gold : darkTeak, x, BOARD_Y + 0.12, 0)
    );
    const face = new THREE.Mesh(faceGeometry, glyphMaterial(glyphs[index] ?? ""));
    face.position.set(x, BOARD_Y + 0.12, 0.022);
    group.add(face);
  };
  forEach(BOARD_X, placeNameBoard);
  const top = BOARD_Y + 0.28;
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(BOARD_X[0], top, 0.02),
    new THREE.Vector3(0, top + 0.42, 0.06),
    new THREE.Vector3(BOARD_X[2], top, 0.02)
  );
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.016, 8, false), rope));
  const placeRopeFinial = (x: number) => placeObject(new THREE.SphereGeometry(0.03, 12, 10), gold, x, top, 0.02);
  group.add(...map([BOARD_X[0], BOARD_X[2]], placeRopeFinial));
  return group;
}

/**
 * Part 5: the meeting gong in its carved gayor frame. Struck at the end of a village meeting, it
 * marks an agreement: in this context we TREAT relations as sets; we do not discover that they are.
 */
export function makeAgreementGong(materials: ObjectionMaterials) {
  const { darkTeak, teak, gold, bronze, rope, cream } = materials;
  const group = new THREE.Group();
  group.add(placeObject(new THREE.BoxGeometry(0.92, 0.06, 0.34), darkTeak, 0, 0.03, 0));
  const postGeometry = new THREE.BoxGeometry(0.07, 0.92, 0.07);
  const placeGongPost = (x: number) => {
    group.add(
      placeObject(postGeometry, teak, x, 0.52, 0),
      placeObject(new THREE.ConeGeometry(0.05, 0.12, 8), gold, x, 1.1, 0)
    );
  };
  forEach([-0.38, 0.38], placeGongPost);
  group.add(placeObject(new THREE.BoxGeometry(0.9, 0.07, 0.08), darkTeak, 0, 0.98, 0));

  const gong = new THREE.Group();
  gong.position.set(0, 0.95, 0);
  const disc = placeObject(new THREE.CylinderGeometry(0.27, 0.27, 0.05, 40), bronze, 0, -0.42, 0);
  disc.rotation.x = Math.PI / 2;
  const boss = placeObject(new THREE.SphereGeometry(0.075, 20, 14), gold, 0, -0.42, 0.03);
  boss.scale.z = 0.6;
  const cordGeometry = new THREE.CylinderGeometry(0.006, 0.006, 0.16, 6);
  gong.add(
    disc,
    boss,
    placeObject(cordGeometry, rope, -0.12, -0.08, 0),
    placeObject(cordGeometry, rope, 0.12, -0.08, 0)
  );
  disc.onBeforeRender = () => {
    gong.rotation.x = Math.sin(performance.now() * 0.0015) * 0.05;
  };
  group.add(gong);

  const mallet = new THREE.Group();
  mallet.add(
    placeObject(new THREE.CylinderGeometry(0.014, 0.014, 0.36, 8), teak, 0, 0.18, 0),
    placeObject(new THREE.SphereGeometry(0.05, 14, 12), cream, 0, 0.37, 0)
  );
  mallet.position.set(0.3, 0.06, 0.12);
  mallet.rotation.z = 0.9;
  group.add(mallet);
  return group;
}
