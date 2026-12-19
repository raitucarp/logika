import React from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { pageShell } from "@/components/ui/recipes";

interface PageFrameProps {
  /** The topic being read, so the header's topic list can mark it. */
  readonly currentSectionId?: string;
  readonly className?: string;
  readonly children: React.ReactNode;
}

/** What every page shares: the site header above its content and the footer below. */
export const PageFrame = ({ currentSectionId, className, children }: PageFrameProps) => (
  <div className={pageShell({ className })}>
    <SiteHeader currentSectionId={currentSectionId} />
    {children}
    <SiteFooter />
  </div>
);
