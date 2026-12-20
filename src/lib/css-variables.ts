import type { CSSProperties } from "react";

/** Inline style that may also set CSS custom properties (`--name`), which React's own style type leaves out. */
export type CssVariableStyle = CSSProperties & { [customProperty: `--${string}`]: string | number | undefined };
