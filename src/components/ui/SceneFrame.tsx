import React from "react";

/** A scene inside a frame that already names it and takes its keys (a game board) is only "presentation". */
export type SceneRole = "img" | "application" | "presentation";

interface SceneFrameProps extends React.PropsWithChildren {
  /** "img" for a scene to look at, "application" for one that takes keys and pointer, like a game board. */
  readonly role: SceneRole;
  readonly label: string;
  readonly className?: string;
}

/** The box a 3D scene is drawn in, named for readers who cannot see it. */
export const SceneFrame = ({ role, label, className, children }: SceneFrameProps) => (
  <div role={role} aria-label={label} className={className}>
    {children}
  </div>
);
