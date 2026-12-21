import React, { type ReactNode } from "react";

interface PageMainProps {
  readonly className?: string;
  readonly children: ReactNode;
}

/** The page's own content, the landmark screen readers jump to. */
export const PageMain = ({ className, children }: PageMainProps) => <main className={className}>{children}</main>;
