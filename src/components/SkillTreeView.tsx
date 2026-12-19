"use client";

import React, { useState } from "react";
import { useAtom } from "jotai";
import { PiDownloadSimpleBold, PiUploadSimpleBold } from "react-icons/pi";
import { gamificationAtom } from "@/store/atoms";
import { exportProgressJson, importProgressJson } from "@/lib/gamification";
import { CurriculumTree } from "@/components/skilltree/CurriculumTree";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { AlmanacButton } from "@/components/ui/primitives";
import { surface, text } from "@/components/ui/recipes";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { RankBanner } from "./profile/RankBanner";
import { BadgesGallery } from "./profile/BadgesGallery";
import { skillTreeView as s } from "./SkillTreeView.styles";

const { view } = skilltreeCopy;
const { backupTitle, backupDescription, exportLabel, importLabel, importSuccess, importError } = view;
const BACKUP_FILE_PREFIX = "logika-progres-";
const ISO_DATE_LENGTH = 10;
const JSON_BLOB_OPTIONS = { type: "application/json" };
const CLASS_NAMES = {
  root: "space-y-10",
  tree: surface({ padding: "md" }),
  backup: surface({ variant: "inset", padding: "base", className: s.backup() }),
  backupTitle: "font-display text-lg font-bold",
  backupDescription: text({ size: "sm", leading: "none", className: "mt-1" }),
  backupActions: "flex shrink-0 items-center gap-2.5",
  importStatus: text({ tone: "secondary", size: "sm", weight: "semibold", leading: "none", className: "mt-2" }),
} as const;
const EXPORT_BUTTON = { type: BUTTON_TYPE, variant: "outline", size: "sm" } as const;
/** The file picker itself is hidden; its label is styled as the button. */
const IMPORT_INPUT = { type: "file", accept: "application/json", className: "hidden" } as const;

/** Saves the progress backup as a dated JSON file. */
async function downloadBackup() {
  const backupJson = await exportProgressJson();
  const backupBlob = new Blob([backupJson], JSON_BLOB_OPTIONS);
  const backupUrl = URL.createObjectURL(backupBlob);
  const todayIso = new Date().toISOString().slice(0, ISO_DATE_LENGTH);
  const downloadLink = document.createElement("a");
  downloadLink.href = backupUrl;
  downloadLink.download = `${BACKUP_FILE_PREFIX}${todayIso}.json`;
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
    } catch {
      setImportStatus(importError);
    }
  };
  return { importStatus, handleImport };
}

/** The result of the last restore, once there is one. */
function ImportStatusLine({ importStatus }: { readonly importStatus: string }) {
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
        <label className={s.importLabel()}>
          <PiUploadSimpleBold className={ICON_SIZES.sm} /> {importLabel}
          <input {...IMPORT_INPUT} onChange={handleImport} />
        </label>
      </div>
    </div>
  );
}

/** The profile page: rank, the skill tree, the badges, and the backup of it all. */
export function SkillTreeView() {
  const [gamification] = useAtom(gamificationAtom);
  return (
    <div className={CLASS_NAMES.root}>
      <RankBanner gamification={gamification} />
      <div className={CLASS_NAMES.tree}>
        <CurriculumTree />
      </div>
      <BadgesGallery unlockedBadges={gamification.unlockedBadges} />
      <BackupPanel />
    </div>
  );
}
