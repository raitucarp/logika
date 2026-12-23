"use client";

import React from "react";
import { find, lowerFirst, map } from "lodash-es";
import { match } from "ts-pattern";
import { PlainButton, Span } from "@/components/ui/Blocks";
import sampleCopy from "@/data/copy/skilltree-sample.json";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { ownedCountOf, skillStanding } from "@/lib/skills/skill-tree";
import type { PlacedCluster, PlacedSeal, PlacedStamp, SampleLayout } from "./sample-layout-types";
import type { SampleTree } from "./useSampleTree";
import { captionLooks } from "./views.styles";

const { caption } = sampleCopy;
const partAbility: Readonly<Record<string, string>> = sampleCopy.partAbility;
const { status: statusNames, skills: skillCopy } = skilltreeCopy;

interface NoteProps {
  readonly eyebrow: string;
  readonly heading: string;
  readonly body: string;
  /** The button that goes one level closer, when there is one. */
  readonly action?: string;
  readonly onAction?: () => void;
}

interface ActionProps {
  readonly action: string;
  readonly onAction: () => void;
}

/** The button that takes the reader one level closer. */
const CaptionAction = ({ action, onAction }: ActionProps) => (
  <PlainButton className={captionLooks.action()} onPress={onAction}>
    {action}
  </PlainButton>
);

/** The words under the drawing, and a button to go closer. */
function CaptionNote({ eyebrow, heading, body, action, onAction }: NoteProps) {
  const hasAction = action !== undefined && onAction !== undefined;
  const button = hasAction ? <CaptionAction action={action} onAction={onAction} /> : null;
  return (
    <Span className={captionLooks.box()}>
      <Span className={captionLooks.text()}>
        <Span className={captionLooks.eyebrow()}>{eyebrow}</Span>
        <Span className={captionLooks.heading()}>{heading}</Span>
        <Span className={captionLooks.body()}>{body}</Span>
      </Span>
      {button}
    </Span>
  );
}

const nowYouCan = (ability: string) => `${caption.nowYouCan} ${lowerFirst(ability)}.`;

interface SampleCaptionProps {
  readonly tree: SampleTree;
  readonly layout: SampleLayout;
}

const NO_BODY = "";

/** What the chosen node at the current level is, in words a learner understands. */
export function SampleCaption({ tree, layout }: SampleCaptionProps) {
  const { level, chosenPart, chosenChapter, chosenSkill, statusOf, ownership, nearLayout, openMiddle, openNear } = tree;
  const emptyNote: NoteProps = { eyebrow: layout.partTitle, heading: caption.empty, body: NO_BODY };
  const describePart = (): NoteProps => {
    const isChosen = ({ partId }: PlacedCluster) => partId === chosenPart;
    const cluster = find(layout.far.clusters, isChosen);
    if (!cluster) return emptyNote;
    const { partId, title: heading, dots, isSample } = cluster;
    const eyebrow = `${dots.length} ${caption.chapters}`;
    const ability: string | undefined = partAbility[partId];
    const promise = ability === undefined ? NO_BODY : nowYouCan(ability);
    if (!isSample) return { eyebrow, heading, body: `${promise} ${caption.notInSample}` };
    return { eyebrow, heading, body: promise, action: caption.openMiddle, onAction: openMiddle };
  };
  const describeChapter = (): NoteProps => {
    const isChosen = ({ chapterId }: PlacedStamp) => chapterId === chosenChapter;
    const stamp = find(layout.middle.stamps, isChosen);
    if (!stamp) return emptyNote;
    const { chapterId, ability, classTitle: eyebrow } = stamp;
    const readSkill = ({ skill }: PlacedSeal) => skill;
    const { owned, total } = ownedCountOf(map(layout.near[chapterId].seals, readSkill), ownership);
    const counted = `${owned}/${total} ${caption.skills} ${caption.owned}`;
    const body = `${caption.titlePrefix}: ${eyebrow} · ${statusNames[statusOf(chapterId)]} · ${counted}`;
    return { eyebrow, heading: nowYouCan(ability), body, action: caption.openNear, onAction: openNear };
  };
  const describeSkill = (): NoteProps => {
    const isChosen = ({ skill }: PlacedSeal) => skill.id === chosenSkill;
    const seal = find(nearLayout.seals, isChosen);
    if (!seal) return emptyNote;
    const { kind, name, label, explanation } = seal.skill;
    const standing = skillStanding(seal.skill, ownership);
    const prefix = standing === "dimiliki" ? skillCopy.ownedTitlePrefix : skillCopy.openTitlePrefix;
    const eyebrow = `${skillCopy.kind[kind]} · ${skillCopy.standing[standing]}`;
    return { eyebrow, heading: `${prefix} ${name}`, body: `${nowYouCan(label)} ${explanation}` };
  };
  const note = match(level)
    .returnType<NoteProps>()
    .with("far", describePart)
    .with("middle", describeChapter)
    .with("near", describeSkill)
    .exhaustive();
  return <CaptionNote {...note} />;
}
