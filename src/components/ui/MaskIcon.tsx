import React from "react";
import { compact, join } from "lodash-es";
import type maskIcons from "@/data/mask-icons.json";
import { IS_HIDDEN_FROM_READERS } from "./attributes";

/** A Game Icon listed in src/data/mask-icons.json. */
export type MaskIconName = keyof typeof maskIcons;

interface MaskIconProps {
  readonly name: MaskIconName;
  readonly className?: string;
}

/**
 * A Game Icon drawn by a CSS mask from src/app/mask-icons.css. It looks and sizes like the react-icons <svg>, but a
 * page carries only an empty <span> instead of the icon's path, which counts where an icon repeats on every page
 * (header, footer) or many times on one. It only decorates the words beside it, so readers skip it.
 */
export function MaskIcon({ name, className }: MaskIconProps) {
  const iconClassName = join(compact(["icon-mask", `icon-mask-${name}`, className]), " ");
  return <span className={iconClassName} aria-hidden={IS_HIDDEN_FROM_READERS} />;
}
