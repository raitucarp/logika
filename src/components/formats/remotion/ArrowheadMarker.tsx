const ARROWHEAD = {
  marker: { viewBox: "0 0 10 10", refX: "8", refY: "5", markerWidth: "6", markerHeight: "6", orient: "auto-start-reverse" },
  tip: { d: "M0 0 L10 5 L0 10 z" },
} as const;

/** The arrowhead every mapping picture of the stage ends its arrows with, in the arrow's own colour. */
export function ArrowheadMarker({ id, color }: { readonly id: string; readonly color: string }) {
  return (
    <marker id={id} {...ARROWHEAD.marker}>
      <path {...ARROWHEAD.tip} fill={color} />
    </marker>
  );
}
