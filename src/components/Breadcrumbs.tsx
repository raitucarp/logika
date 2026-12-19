import React from "react";
import { ChevronRight } from "lucide-react";
import { ICON_SIZES } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";

const DEFAULT_LINK_CLASS_NAME = "hover:underline";

interface CrumbLinkProps {
  readonly href: string;
  readonly label: string;
  readonly className?: string;
}

/** A step back up the book: the home page, a part or a topic. */
export const CrumbLink = ({ href, label, className = DEFAULT_LINK_CLASS_NAME }: CrumbLinkProps) => (
  <AppLink href={href} className={className}>
    {label}
  </AppLink>
);

/** The arrow between two steps of a breadcrumb trail. */
export const CrumbSeparator = () => <ChevronRight className={ICON_SIZES.sm} />;
