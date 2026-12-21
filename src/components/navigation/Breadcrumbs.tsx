import React from "react";
import { map } from "lodash-es";
import { PiCaretRightBold } from "react-icons/pi";
import { IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import navigationCopy from "@/data/copy/navigation.json";
import type { Crumb } from "@/lib/seo/json-linked-data";
import { RouteIcon } from "./RouteIcon";
import { breadcrumbs as breadcrumbStyles } from "./Breadcrumbs.styles";

const { breadcrumbAria } = navigationCopy.sectionPage;
const CURRENT_PAGE = "page";
const HOME_ICON_SIZE = "small";

export type CrumbTrailLook = "page" | "bar";

const CrumbSeparator = () => (
  <PiCaretRightBold className={breadcrumbStyles.separator()} aria-hidden={IS_HIDDEN_FROM_READERS} />
);

interface CrumbLinkProps {
  readonly name: string;
  readonly path: string;
  readonly isHome: boolean;
}

/** A step back up the book; home carries its icon and, on phones, only its icon. */
function CrumbLink({ name, path, isHome }: CrumbLinkProps) {
  const homeIcon = isHome ? <RouteIcon href={path} size={HOME_ICON_SIZE} /> : null;
  const nameClassName = isHome ? breadcrumbStyles.homeName() : undefined;
  return (
    <AppLink href={path} className={breadcrumbStyles.link()}>
      {homeIcon}
      <span className={nameClassName}>{name}</span>
    </AppLink>
  );
}

interface CurrentCrumbProps {
  readonly name: string;
  readonly look: CrumbTrailLook;
}

/** The page being read: its own title, not a link. */
const CurrentCrumb = ({ name, look }: CurrentCrumbProps) => (
  <span aria-current={CURRENT_PAGE} className={breadcrumbStyles.current({ look })}>
    {name}
  </span>
);

interface CrumbStepProps {
  readonly crumb: Crumb;
  readonly position: number;
  readonly isLast: boolean;
  readonly look: CrumbTrailLook;
}

function CrumbStepLabel({ crumb: { name, path }, position, isLast, look }: CrumbStepProps) {
  if (isLast || !path) return <CurrentCrumb name={name} look={look} />;
  const isHome = position === 0;
  return <CrumbLink name={name} path={path} isHome={isHome} />;
}

function CrumbStep(step: CrumbStepProps) {
  const separator = step.position > 0 ? <CrumbSeparator /> : null;
  return (
    <li className={breadcrumbStyles.step()}>
      {separator}
      <CrumbStepLabel {...step} />
    </li>
  );
}

interface CrumbFrameProps {
  readonly look: CrumbTrailLook;
  readonly children: React.ReactNode;
}

const CrumbFrame = ({ look, children }: CrumbFrameProps) => (
  <nav aria-label={breadcrumbAria}>
    <ol className={breadcrumbStyles.trail({ look })}>{children}</ol>
  </nav>
);

interface CrumbTrailProps {
  readonly crumbs: readonly Crumb[];
  readonly look?: CrumbTrailLook;
}

/** Where this page sits in the book, the same trail search engines read. */
export function CrumbTrail({ crumbs, look = "page" }: CrumbTrailProps) {
  const lastPosition = crumbs.length - 1;
  const renderStep = (crumb: Crumb, position: number) => {
    const stepKey = `${crumb.path ?? ""}:${crumb.name}`;
    const isLast = position === lastPosition;
    return <CrumbStep key={stepKey} crumb={crumb} position={position} isLast={isLast} look={look} />;
  };
  const steps = map(crumbs, renderStep);
  return <CrumbFrame look={look}>{steps}</CrumbFrame>;
}
