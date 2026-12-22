import * as Drawing from "@/components/ui/Drawing";
const ARROWHEAD = {
  marker: {
    viewBox: "0 0 10 10",
    refX: "8",
    refY: "5",
    markerWidth: "6",
    markerHeight: "6",
    orient: "auto-start-reverse",
  },
  tip: { d: "M0 0 L10 5 L0 10 z" },
} as const;

interface ArrowheadMarkerProps {
  readonly id: string;
  readonly color: string;
}

/** The arrowhead every mapping picture of the stage ends its arrows with, in the arrow's own colour. */
export function ArrowheadMarker({ id, color }: ArrowheadMarkerProps) {
  return (
    <Drawing.Marker id={id} {...ARROWHEAD.marker}>
      <Drawing.Path {...ARROWHEAD.tip} fill={color} />
    </Drawing.Marker>
  );
}
