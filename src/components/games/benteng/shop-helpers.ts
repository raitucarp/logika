import { map } from "lodash-es";
import { makeBlock } from "../engine";
import { screenBox } from "./frame";
import { type ScreenBox } from "./frame-boxes";
import { PIER_Z, STEP } from "./shop-sizes";
import type { CreateSizeInput } from "./shop-types";
import type { TowerSpecification } from "./types";

/** One wooden post of the pier beside every tower on sale. */
export const makePierPosts = (towers: TowerSpecification[], color: string) => {
  const createPost = (_: TowerSpecification, index: number) => {
    const post = makeBlock(0.16, 0.7, 0.16, { color }, 0.04);
    post.position.set(0.6 + index * STEP - STEP / 2 + 0.05, -0.85, PIER_Z + 0.5);
    return post;
  };
  return map(towers, createPost);
};

export const createSize = ({ item }: CreateSizeInput) => screenBox([item.group]);
export const measureScreenWidth = ({ screenX1, screenX0 }: ScreenBox) => screenX1 - screenX0;
