import React from "react";
import { clanHue, clanShape, markPath } from "./pal-clans";

/** A clan's mark: its own shape in its own colour, so the clans stay apart even without colour. */
export function PalClanMark({ n, size = 14, title }: { readonly n: number; readonly size?: number; readonly title?: string }) {
  const isHiddenMark = title ? undefined : true;
  const markRole = title ? "img" : undefined;
  const titleTag = title ? <title>{title}</title> : null;
  return (
    <svg viewBox="-10 -10 20 20" width={size} height={size} aria-hidden={isHiddenMark} role={markRole}>
      {titleTag}
      <path d={markPath(clanShape(n), 8)} fill={clanHue(n)} fillRule="evenodd" stroke="rgba(0,0,0,0.45)" strokeWidth="1.2" />
    </svg>
  );
}
