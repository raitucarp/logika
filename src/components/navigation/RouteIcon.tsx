import React from "react";
import { IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { routeLookOf } from "./route-looks";
import { routeIcon } from "./RouteIcon.styles";

export type RouteIconSize = "small" | "medium" | "large";

interface RouteIconProps {
  readonly href: string;
  readonly size?: RouteIconSize;
  readonly className?: string;
}

/** The icon of the page a link leads to; it decorates the link's own words, so readers skip it. */
export function RouteIcon({ href, size, className }: RouteIconProps) {
  const { icon: Icon, tone } = routeLookOf(href);
  const iconClassName = routeIcon({ tone, size, className });
  return <Icon className={iconClassName} aria-hidden={IS_HIDDEN_FROM_READERS} />;
}
