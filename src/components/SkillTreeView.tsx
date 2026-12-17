"use client";

import React, { useState } from "react";
import { useAtom } from "jotai";
import { PiDownloadSimpleBold, PiUploadSimpleBold } from "react-icons/pi";
import { gamificationAtom } from "@/store/atoms";
import { exportProgressJson, importProgressJson } from "@/lib/gamification";
import { CurriculumTree } from "@/components/skilltree/CurriculumTree";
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
  const statusClassName = text({ tone: "secondary", size: "sm", weight: "semibold", leading: "none", className: "mt-2" });
  return <p className={statusClassName}>{importStatus}</p>;
}

export function SkillTreeView() {
  const [gamification] = useAtom(gamificationAtom);
  const { importStatus, handleImport } = useBackupImport();
  const treeClassName = surface({ padding: "md" });
  const backupClassName = surface({ variant: "inset", padding: "base", className: s.backup() });
  const descriptionClassName = text({ size: "sm", leading: "none", className: "mt-1" });

  return (
    <div className="space-y-10">
      <RankBanner gamification={gamification} />

      <div className={treeClassName}>
        <CurriculumTree />
      </div>

      <BadgesGallery unlockedBadges={gamification.unlockedBadges} />

      <div className={backupClassName}>
        <div>
          <h3 className="font-display text-lg font-bold">{backupTitle}</h3>
          <p className={descriptionClassName}>{backupDescription}</p>
          <ImportStatusLine importStatus={importStatus} />
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          <AlmanacButton type="button" variant="outline" size="sm" onClick={downloadBackup}>
            <PiDownloadSimpleBold className="h-3.5 w-3.5" /> {exportLabel}
          </AlmanacButton>
          <label className={s.importLabel()}>
            <PiUploadSimpleBold className="h-3.5 w-3.5" /> {importLabel}
            <input type="file" accept="application/json" onChange={handleImport} className="hidden" />
          </label>
        </div>
      </div>
    </div>
  );
}
