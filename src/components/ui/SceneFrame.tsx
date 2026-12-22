import React from "react";

type SceneRole = "img" | "application";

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
