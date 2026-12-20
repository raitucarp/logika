import { type Dancer } from "./dancer";
import { type Material } from "./rug";
import { type Sash } from "./sash";
import type { RoundSpecification } from "./types";
import type { CreateDancerEntryResult, CreateRugEntryResult } from "./scene-types";

export const PLUM = "#6b3a5a";

export const readDancers = ({ dancers }: RoundSpecification) => dancers;

export const readRugs = ({ rugs }: RoundSpecification) => rugs;

export const dropSash = ({ drop }: Sash) => drop();

export const createDancerEntry = (dancer: Dancer): [string, CreateDancerEntryResult] => [dancer.id, dancer];

export const createRugEntry = (material: Material): [string, CreateRugEntryResult] => [material.id, material];
