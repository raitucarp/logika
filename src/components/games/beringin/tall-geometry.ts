import * as THREE from "three";
import { flatMap, map } from "lodash-es";
import { allAddresses } from "./plan";
import { addressPosition, ROOT_Y, TEXT } from "./layout";
import { addressLabel, idOf } from "./rules-address";
import { BUD, name0Of, rectangleAt, screenX } from "./tall-screen";
import { familyRows, rowsOf, type Node } from "./tall-tree";
import { labelWidth } from "./tiers";
import { depthOf, type Tree } from "./tree";
import type { Base, SproutSpecification } from "./types";
import type { TallOptions } from "./plan-tall";

export const makeVector = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

export interface TallGeometryContext {
  shortTree: Tree | null;
  lineHeight: number;
  tiers: TallOptions["tiers"];
  shown: (id: string, text: string) => string;
  base: Base;
  tree: Tree | null;
  sproutSpecification: SproutSpecification | undefined;
  tagged: string[];
  textScale: TallOptions["textScale"];
  step: number;
}

export const createTallGeometry = ({
  shortTree,
  lineHeight,
  tiers,
  shown,
  base,
  tree,
  sproutSpecification,
  tagged,
  textScale,
  step,
}: TallGeometryContext) => {
  const packed = shortTree ? familyRows(shortTree, lineHeight, tiers, []) : null;

  const nodeWriterOf = (knotTree: Tree) => (id: string) => ({
    id,
    column: packed?.x[id] ?? 0,
    depth: depthOf(knotTree, id),
    text: shown(id, knotTree.label[id] ?? id),
  });

  const describeAddressNode = (address: string) => ({
    id: idOf(address),
    column: addressPosition(base, address).x,
    depth: address.length,
    text: addressLabel(base, address),
  });

  const nodes: Node[] = tree
    ? map(tree.ids, nodeWriterOf(tree))
    : map(sproutSpecification ? allAddresses(base, sproutSpecification.depth) : [], describeAddressNode);

  const rowLayout = packed ? { columnScale: 1, tiers: packed.tiers } : rowsOf(nodes, lineHeight, tiers);

  const nameY = (id: string) =>
    name0Of(lineHeight, tagged.length ? Math.max(BUD, (TEXT.tag * textScale) / 2) : BUD) +
    (rowLayout.tiers[id] ?? 0) * step;

  /** A branch number sits on its leaf's bud (tall papan rows have no room for "cabang n" tags). */
  const tagWidth = labelWidth("9", TEXT.tag * textScale);

  /** Knot geometry for a row height dy, and its screen rects (names, buds, tags, "…"). */
  const geometry = (deltaY: number) => {
    const at = (column: number, depth: number) => makeVector(column * rowLayout.columnScale, ROOT_Y + depth * deltaY);
    const addressAt = (address: string) => at(addressPosition(base, address).x, address.length);
    const dotAt = (address: string, isSide: boolean) => {
      if (!isSide) return addressAt(address).add(makeVector(0, nameY(idOf(address)) + step));
      const [secondAddress, thirdAddress] = [addressAt(`${address}2`), addressAt(`${address}3`)];
      return makeVector(
        thirdAddress.x + (thirdAddress.x - secondAddress.x) / 2,
        thirdAddress.y - (BUD + 0.05 + lineHeight / 2) / screenX
      );
    };
    const createRectangle = ({ column, depth, id, text }: Node) => {
      const point = at(column, depth);
      const address = id.slice(1);
      const bud = tagged.includes(id)
        ? rectangleAt(point.x, screenX * point.y, tagWidth, TEXT.tag * textScale, "tag")
        : rectangleAt(point.x, screenX * point.y, 2 * BUD, 2 * BUD, "bud", false);
      const up =
        !tree && base === "binary" && address.length === sproutSpecification?.depth ? [dotAt(address, false)] : [];
      const side =
        !tree && base === "nat" && address.length < (sproutSpecification?.depth ?? 0) ? [dotAt(address, true)] : [];
      const createDot = ({ x, y }: THREE.Vector3) =>
        rectangleAt(x, screenX * y, labelWidth("…", lineHeight), lineHeight, "dot");
      const dots = map([...up, ...side], createDot);
      return [
        rectangleAt(point.x, screenX * (point.y + nameY(id)), labelWidth(text, lineHeight), lineHeight, "name"),
        bud,
        ...dots,
      ];
    };
    const rectangles = flatMap(nodes, createRectangle);
    return { at, addressAt, dotAt, rectangles };
  };

  return { nodes, nameY, geometry };
};
