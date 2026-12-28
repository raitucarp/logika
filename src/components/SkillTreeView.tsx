"use client";

import React, { useState } from "react";
import { useAtom } from "jotai";
import { PiDownloadSimpleBold, PiUploadSimpleBold } from "react-icons/pi";
import { gamificationAtom } from "@/store/atoms";
import { exportProgressJson, getTodayIsometric, importProgressJson } from "@/lib/gamification";
import { CurriculumTree } from "@/components/skilltree/CurriculumTree";
import { useSkillTree } from "@/components/skilltree/useSkillTree";
import { everySkillOf, ownedCountOf } from "@/lib/skills/skill-tree";
import { BUTTON_TYPE, GAMIFIED, ICON_SIZES } from "@/components/ui/attributes";
import { AlmanacButton } from "@/components/ui/primitives";
import { heading, surface, text } from "@/components/ui/recipes";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { trackActivity } from "@/lib/analytics/activity";
import { useConsent } from "@/lib/analytics/hooks";
import { joinClassNames } from "@/lib/class-names";
import { ConsentChoice } from "./privacy/ConsentChoice";
import { RankBanner } from "./profile/RankBanner";
import { BadgesGallery } from "./profile/BadgesGallery";
import { ActivityHeatmap } from "./profile/ActivityHeatmap";
import { skillTreeView as skillTreeViewStyles } from "./SkillTreeView.styles";

const { view } = skilltreeCopy;
const { backupTitle, backupDescription, exportLabel, importLabel, importSuccess, importError } = view;
const NO_CHAPTERS = {};
const BACKUP_FILE_PREFIX = "logika-progres-";
const JSON_BLOB_OPTIONS = { type: "application/json" };
const CLASS_NAMES = {
  root: joinClassNames(GAMIFIED, "space-y-10"),
  tree: surface({ padding: "md" }),
  backup: surface({ variant: "inset", padding: "base", className: skillTreeViewStyles.backup() }),
  backupTitle: heading({ level: "lg" }),
  backupDescription: text({ size: "sm", leading: "none", className: "mt-1" }),
  backupActions: "flex shrink-0 items-center gap-2.5",
  importStatus: text({ tone: "secondary", size: "sm", weight: "semibold", leading: "none", className: "mt-2" }),
} as const;
const EXPORT_BUTTON = { type: BUTTON_TYPE, variant: "outline", size: "sm" } as const;
/** The file picker itself is hidden; its label is styled as the button. */
const IMPORT_INPUT = { type: "file", accept: "application/json", className: "hidden" } as const;

/** Saves the progress backup as a dated JSON file. */
async function downloadBackup() {
  trackActivity("backup_export");
  const backupJson = await exportProgressJson();
  const backupBlob = new Blob([backupJson], JSON_BLOB_OPTIONS);
  const backupUrl = URL.createObjectURL(backupBlob);
  const todayIsometric = getTodayIsometric();
  const downloadLink = document.createElement("a");
  downloadLink.setAttribute("href", backupUrl);
  downloadLink.setAttribute("download", `${BACKUP_FILE_PREFIX}${todayIsometric}.json`);
  downloadLink.click();
  URL.revokeObjectURL(backupUrl);
}

/** Restores progress from a chosen backup file and reports how it went. */
function useBackupImport() {
  const [, setGamification] = useAtom(gamificationAtom);
  const [importStatus, setImportStatus] = useState("");
  const handleImport = async ({ target: { files } }: React.ChangeEvent<HTMLInputElement>) => {
    const [chosenFile] = files ?? [];
    if (!chosenFile) return;
    try {
      const backupText = await chosenFile.text();
      const restoredSnapshot = await importProgressJson(backupText);
      setGamification(restoredSnapshot);
      setImportStatus(importSuccess);
      trackActivity("backup_import", { is_success: true });
    } catch {
      setImportStatus(importError);
      trackActivity("backup_import", { is_success: false });
    }
  };
  return { importStatus, handleImport };
}

interface ImportStatusLineProps {
  readonly importStatus: string;
}

/** The result of the last restore, once there is one. */
function ImportStatusLine({ importStatus }: ImportStatusLineProps) {
  if (!importStatus) return null;
  return <p className={CLASS_NAMES.importStatus}>{importStatus}</p>;
}

/** Progress lives in this browser only, so it can be saved to a file and restored from one. */
function BackupPanel() {
  const { importStatus, handleImport } = useBackupImport();
  return (
    <div className={CLASS_NAMES.backup}>
      <div>
        <h3 className={CLASS_NAMES.backupTitle}>{backupTitle}</h3>
        <p className={CLASS_NAMES.backupDescription}>{backupDescription}</p>
        <ImportStatusLine importStatus={importStatus} />
      </div>
      <div className={CLASS_NAMES.backupActions}>
        <AlmanacButton {...EXPORT_BUTTON} onClick={downloadBackup}>
          <PiDownloadSimpleBold className={ICON_SIZES.sm} /> {exportLabel}
        </AlmanacButton>
        <label className={skillTreeViewStyles.importLabel()}>
          <PiUploadSimpleBold className={ICON_SIZES.sm} /> {importLabel}
          <input {...IMPORT_INPUT} onChange={handleImport} />
        </label>
      </div>
    </div>
  );
}

type WrapperProps = React.PropsWithChildren;

const ProfileStack = ({ children }: WrapperProps) => <div className={CLASS_NAMES.root}>{children}</div>;

const TreeBox = () => (
  <div className={CLASS_NAMES.tree}>
    <CurriculumTree />
  </div>
);

/**
 * The profile page: rank, the skill tree, the badges, and the backup of it all. A visitor who does not allow
 * progress to be kept sees that choice here instead.
 */
export function SkillTreeView() {
  const [gamification] = useAtom(gamificationAtom);
  const isProgressOff = useConsent() === "denied";
  const { chapters, ownership } = useSkillTree();
  const ownedSkills = ownedCountOf(everySkillOf(chapters ?? NO_CHAPTERS), ownership);
  if (isProgressOff) return <ConsentChoice />;
  return (
    <ProfileStack>
      <RankBanner gamification={gamification} ownedSkills={ownedSkills} />
      <ActivityHeatmap />
      <TreeBox />
      <BadgesGallery unlockedBadges={gamification.unlockedBadges} />
      <BackupPanel />
    </ProfileStack>
  );
}
