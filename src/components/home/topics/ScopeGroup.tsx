import React from "react";
import { constant, map } from "lodash-es";
import { match } from "ts-pattern";
import { PiCheckBold } from "react-icons/pi";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import pagesCopy from "@/data/copy/pages.json";
import { scopeMenu as scopeMenuStyles } from "./ScopeMenu.styles";
import type { TopicScope } from "./topicData";

const { soonBadge } = pagesCopy.home.topics;
const MENU_ITEM_ROLE = "menuitemradio";

const whenCurrent = () => <PiCheckBold className={ICON_SIZES.sm} />;
const whenNotLive = () => <span className={scopeMenuStyles.badge()}>{soonBadge}</span>;

interface ScopeMarkProps {
  readonly isCurrent: boolean;
  readonly isLive: boolean;
}

/** A tick on the current chapter, a "soon" badge on one not yet published, nothing otherwise. */
const ScopeMark = ({ isCurrent, isLive }: ScopeMarkProps) =>
  match({ isCurrent, isLive })
    .with({ isCurrent: true }, whenCurrent)
    .with({ isLive: false }, whenNotLive)
    .otherwise(constant(null));

interface GroupHeadingProps {
  readonly group: string;
}

function GroupHeading({ group }: GroupHeadingProps) {
  if (!group) return null;
  return <p className={scopeMenuStyles.group()}>{group}</p>;
}

interface ScopeGroupProps {
  readonly group: string;
  readonly scopes: TopicScope[];
  readonly currentKey: string;
  readonly pick: (key: string) => void;
}

interface ScopeItemProps {
  readonly scope: TopicScope;
  readonly isCurrent: boolean;
  readonly pick: (key: string) => void;
}

/** One chapter in the menu, ticked when it is the one shown. */
function ScopeItem({ scope: { key, live: isLive, menuLabel: scopeLabel }, isCurrent, pick }: ScopeItemProps) {
  const handlePick = () => pick(key);
  return (
    <button
      type={BUTTON_TYPE}
      role={MENU_ITEM_ROLE}
      aria-checked={isCurrent}
      onClick={handlePick}
      className={scopeMenuStyles.item({ current: isCurrent, live: isLive })}
    >
      <span>{scopeLabel}</span>
      <ScopeMark isCurrent={isCurrent} isLive={isLive} />
    </button>
  );
}

interface GroupFrameProps {
  readonly children: React.ReactNode;
}

const GroupFrame = ({ children }: GroupFrameProps) => <div>{children}</div>;

/** One stage's chapters under its name. */
export function ScopeGroup({ group, scopes, currentKey, pick }: ScopeGroupProps) {
  const renderScopeItem = (scope: TopicScope) => (
    <ScopeItem key={scope.key} scope={scope} isCurrent={scope.key === currentKey} pick={pick} />
  );
  const scopeItems = map(scopes, renderScopeItem);
  return (
    <GroupFrame>
      <GroupHeading group={group} />
      {scopeItems}
    </GroupFrame>
  );
}
