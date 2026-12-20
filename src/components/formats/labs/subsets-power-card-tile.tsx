"use client";

import { motion, type Transition } from "framer-motion";
import type { SubsetsLabConfiguration } from "@/data/topic-schema";
import { subsetsPower as subsetsPowerStyles } from "./SubsetsPowerCard.styles";

const SUBSET_SIZES = [0, 1, 2, 3, 4] as const;

const ENTRY_FROM = { opacity: 0, scale: 0.9 };

const ENTRY_TO = { opacity: 1, scale: 1 };

interface SubsetTileProps {
  readonly activeElements: string[];
  readonly baseSize: number;
  readonly sub: string[];
  readonly index: number;
  readonly configuration: SubsetsLabConfiguration;
}

/** One subset of the base set. */
export function SubsetTile({ activeElements, baseSize, sub, index, configuration }: SubsetTileProps) {
  const latestElement = activeElements[baseSize - 1];
  const isDoubledNew = baseSize > 0 && sub.includes(latestElement);
  const tileDelay: Transition = { delay: index * 0.02 };
  const subsetText = sub.length === 0 ? "∅" : `{${sub.join(", ")}}`;
  const size = SUBSET_SIZES[sub.length] ?? 4;
  const newTag = isDoubledNew ? ` · ${configuration.newTagPrefix}${latestElement})` : "";
  return (
    <motion.div
      initial={ENTRY_FROM}
      animate={ENTRY_TO}
      transition={tileDelay}
      className={subsetsPowerStyles.subset({ size, fresh: isDoubledNew })}
    >
      <span>{subsetText}</span>
      <span className={subsetsPowerStyles.meta()}>
        {sub.length} {configuration.sizeSuffix}
        {newTag}
      </span>
    </motion.div>
  );
}
