"use client";

import React, { useState } from "react";
import { useAtom } from "jotai";
import { GiOakLeaf } from "react-icons/gi";
import { PiDownloadSimpleBold, PiUploadSimpleBold } from "react-icons/pi";
import { gamificationAtom } from "@/store/atoms";
import { exportProgressJson, importProgressJson } from "@/lib/gamification";
import { PoeSkillTreeCanvas } from "@/components/PoeSkillTreeCanvas";
import { AlmanacButton } from "@/components/ui/primitives";
import { surface, text } from "@/components/ui/recipes";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { RankBanner } from "./profile/RankBanner";
import { CompactSkillList } from "./profile/CompactSkillList";
import { BadgesGallery } from "./profile/BadgesGallery";
import { skillTreeView as s } from "./SkillTreeView.styles";

export function SkillTreeView() {
  const [gamification, setGamification] = useAtom(gamificationAtom);
  const [importStatus, setImportStatus] = useState("");
  const [treeViewMode, setTreeViewMode] = useState<"constellation" | "list">("constellation");
  const { view } = skilltreeCopy;

  async function handleExport() {
    const json = await exportProgressJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `logika-progres-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const snap = await importProgressJson(await file.text());
      setGamification(snap);
      setImportStatus(view.importSuccess);
    } catch {
      setImportStatus(view.importError);
    }
  }

  return (
    <div className="space-y-10">
      <RankBanner gamification={gamification} />

      <div className={surface({ padding: "md", className: "space-y-5" })}>
        <div className={s.header()}>
          <div>
            <div className={s.titleRow()}>
              <GiOakLeaf className="h-5 w-5 text-primary" />
              <h2 className="font-display text-2xl font-bold">{view.heading}</h2>
            </div>
            <p className={text({ leading: "none", className: "max-w-2xl" })}>{view.subtitle}</p>
          </div>
          <div className={s.modeSwitch()}>
            {(["constellation", "list"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setTreeViewMode(m)}
                className={s.modeOption({ active: treeViewMode === m })}
              >
                {m === "constellation" ? view.constellationTab : view.listTab}
              </button>
            ))}
          </div>
        </div>

        {treeViewMode === "constellation" ? (
          <PoeSkillTreeCanvas />
        ) : (
          <CompactSkillList completedKeys={gamification.completedKeys} />
        )}
      </div>

      <BadgesGallery unlockedBadges={gamification.unlockedBadges} />

      <div className={surface({ variant: "inset", padding: "base", className: s.backup() })}>
        <div>
          <h3 className="font-display text-lg font-bold">{view.backupTitle}</h3>
          <p className={text({ size: "sm", leading: "none", className: "mt-1" })}>{view.backupDescription}</p>
          {importStatus && (
            <p className={text({ tone: "secondary", size: "sm", weight: "semibold", leading: "none", className: "mt-2" })}>
              {importStatus}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          <AlmanacButton type="button" variant="outline" size="sm" onClick={handleExport}>
            <PiDownloadSimpleBold className="h-3.5 w-3.5" /> {view.exportLabel}
          </AlmanacButton>
          <label className={s.importLabel()}>
            <PiUploadSimpleBold className="h-3.5 w-3.5" /> {view.importLabel}
            <input type="file" accept="application/json" onChange={handleImport} className="hidden" />
          </label>
        </div>
      </div>
    </div>
  );
}
