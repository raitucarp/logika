import React from "react";
import { PiMapPinDuotone } from "react-icons/pi";
import { DECORATIVE_ALT, ICON_SIZES, LAZY_LOADING } from "@/components/ui/attributes";
import { Box, DefinitionList, Paragraph, PlainButton, SubHeading } from "@/components/ui/Blocks";
import { realmCodex as realmCodexStyles } from "./RealmCodex.styles";
import type { Realm } from "./world-data";
import { SiteImage } from "@/components/ui/SiteImage";

type WrapperProps = React.PropsWithChildren;
type ClassBoxProps = WrapperProps & { readonly className: string };

const CLASS_NAMES = {
  heading: realmCodexStyles.heading(),
  statistics: realmCodexStyles.statistics(),
  locked: realmCodexStyles.locked(),
  image: realmCodexStyles.image(),
} as const;

/** A plain block of the codex with one of its own styles. */
export const CodexBox = ({ className, children }: ClassBoxProps) => <Box className={className}>{children}</Box>;

export const CodexHeading = ({ children }: WrapperProps) => (
  <SubHeading className={CLASS_NAMES.heading}>{children}</SubHeading>
);

export const StatisticsList = ({ children }: WrapperProps) => (
  <DefinitionList className={CLASS_NAMES.statistics}>{children}</DefinitionList>
);

export const LockedNote = ({ children }: WrapperProps) => (
  <Paragraph className={CLASS_NAMES.locked}>{children}</Paragraph>
);

interface RealmPictureProps {
  readonly source: string;
}

export const RealmPicture = ({ source }: RealmPictureProps) => (
  <SiteImage source={source} fallbackAlt={DECORATIVE_ALT} className={CLASS_NAMES.image} loading={LAZY_LOADING} />
);

interface NeighbourButtonProps {
  readonly realm: Realm;
  readonly onPick: (id: string) => void;
}

/** A road to a neighbouring realm: pressing it flies the map there. */
export function NeighbourButton({ realm: { id, live: isLive, part }, onPick }: NeighbourButtonProps) {
  const handlePick = () => onPick(id);
  const buttonClassName = realmCodexStyles.neighbour({ live: isLive });
  return (
    <PlainButton className={buttonClassName} onPress={handlePick}>
      <PiMapPinDuotone className={ICON_SIZES.md} /> {part.realmName}
    </PlainButton>
  );
}
