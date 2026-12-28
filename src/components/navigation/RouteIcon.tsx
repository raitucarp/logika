import React from "react";
import { MaskIcon } from "@/components/ui/MaskIcon";
import { routeLookOf } from "./route-looks";
import { routeIcon } from "./RouteIcon.styles";

export type RouteIconSize = "small" | "medium" | "large";

interface RouteIconProps {
  readonly href: string;
  readonly size?: RouteIconSize;
  readonly className?: string;
}

/**
 * The icon of the page a link leads to; it decorates the link's own words, so readers skip it. It is drawn as a CSS
 * mask: the header and footer repeat these links on every page, and an inline path would ride along each time.
 */
export function RouteIcon({ href, size, className }: RouteIconProps) {
  const { mask, tone } = routeLookOf(href);
  const iconClassName = routeIcon({ tone, size, className });
  return <MaskIcon name={mask} className={iconClassName} />;
}
