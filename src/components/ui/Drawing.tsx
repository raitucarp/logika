import React from "react";

/**
 * SVG building blocks that pass every attribute through unchanged, so scenes outside src/components/ui can draw
 * without raw markup in an exported component. Import the module whole: <Drawing.Group>, <Drawing.Text>, ...
 */

type CanvasProps = React.ComponentProps<"svg">;
/** The drawing surface of a scene. */
export const Canvas = (props: CanvasProps) => <svg {...props} />;

type GroupProps = React.ComponentProps<"g">;
export const Group = (props: GroupProps) => <g {...props} />;

type RectangleProps = React.ComponentProps<"rect">;
export const Rectangle = (props: RectangleProps) => <rect {...props} />;

type CircleProps = React.ComponentProps<"circle">;
export const Circle = (props: CircleProps) => <circle {...props} />;

type EllipseProps = React.ComponentProps<"ellipse">;
export const Ellipse = (props: EllipseProps) => <ellipse {...props} />;

type LineProps = React.ComponentProps<"line">;
export const Line = (props: LineProps) => <line {...props} />;

type PathProps = React.ComponentProps<"path">;
export const Path = (props: PathProps) => <path {...props} />;

type PolygonProps = React.ComponentProps<"polygon">;
export const Polygon = (props: PolygonProps) => <polygon {...props} />;

type PolylineProps = React.ComponentProps<"polyline">;
export const Polyline = (props: PolylineProps) => <polyline {...props} />;

type TextProps = React.ComponentProps<"text">;
export const Text = (props: TextProps) => <text {...props} />;

type TextRunProps = React.ComponentProps<"tspan">;
/** A run of text inside a Text, with its own position or style. */
export const TextRun = (props: TextRunProps) => <tspan {...props} />;

type DefinitionsProps = React.ComponentProps<"defs">;
/** Shapes and paints that other shapes refer to by id. */
export const Definitions = (props: DefinitionsProps) => <defs {...props} />;

type MarkerProps = React.ComponentProps<"marker">;
export const Marker = (props: MarkerProps) => <marker {...props} />;

type PatternProps = React.ComponentProps<"pattern">;
export const Pattern = (props: PatternProps) => <pattern {...props} />;

type LinearGradientProps = React.ComponentProps<"linearGradient">;
export const LinearGradient = (props: LinearGradientProps) => <linearGradient {...props} />;

type GradientStopProps = React.ComponentProps<"stop">;
export const GradientStop = (props: GradientStopProps) => <stop {...props} />;

type PanelProps = React.ComponentProps<"div">;
/** A plain HTML block laid over or beside a drawing. */
export const Panel = (props: PanelProps) => <div {...props} />;
