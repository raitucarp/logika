import { constant } from "lodash-es";
import { match } from "ts-pattern";
import { fill } from "./rules";
import type { Labels, TowerSpecification } from "./types";

export const towerName = (specification: TowerSpecification, labels: Labels) =>
  fill(
    match(specification.kind)
      .with("number", constant(labels.nameNumber))
      .with("word", constant(labels.nameWord))
      .with("stream", constant(labels.nameStream))
      .exhaustive(),
    { glyph: specification.glyph }
  );
