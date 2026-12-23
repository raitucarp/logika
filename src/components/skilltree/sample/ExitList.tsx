"use client";

import React from "react";
import { map } from "lodash-es";
import { List, ListItem, Span } from "@/components/ui/Blocks";
import * as Drawing from "@/components/ui/Drawing";
import sampleCopy from "@/data/copy/skilltree-sample.json";
import type { ExitTag } from "./sample-layout-types";
import { viewLooks } from "./views.styles";

const { caption, exitsHeading } = sampleCopy;

interface ExitListProps {
  readonly exits: readonly ExitTag[];
  /** The parts fed by the chosen chapter, written in red. */
  readonly lit: ReadonlySet<string>;
}

/** On a phone, the parts this one feeds, listed above the tree where the strokes leaving it end. */
export function ExitList({ exits, lit }: ExitListProps) {
  const listExit = ({ partId, title, linkCount }: ExitTag) => {
    const count = `${linkCount} ${caption.links}`;
    const itemClassName = viewLooks.exitItem({ lit: lit.has(partId) });
    return (
      <ListItem key={partId} className={itemClassName}>
        {title}
        <Span className={viewLooks.exitCount()}>{count}</Span>
      </ListItem>
    );
  };
  const items = map(exits, listExit);
  return (
    <Drawing.Panel className={viewLooks.exitList()}>
      <Span className={viewLooks.exitHeading()}>{exitsHeading}</Span>
      <List className={viewLooks.exitItems()}>{items}</List>
    </Drawing.Panel>
  );
}
