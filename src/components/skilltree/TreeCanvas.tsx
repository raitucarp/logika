"use client";

import React, { useCallback } from "react";
import { useAtomValue } from "jotai";
import { CURRICULUM_NODES } from "@/lib/curriculum/graph";
import { themeSettingsAtom } from "@/store/atoms";
import { DetailPanel, HoverCard, ZoomToolbar, useHoveredChapter } from "./TreeCanvasParts";
import { CanvasShell } from "./TreeCanvasFrame";
import { TreeEdges } from "./TreeEdges";
import { TreeHub } from "./TreeHub";
import { TreeNodeButton } from "./TreeNodeButton";
import { TreeScene } from "./TreeScene";
import { nodeCentre } from "./geometry";
import { nodeSize, type NodeSize } from "./node-look";
import type { CurriculumModel } from "./useCurriculumModel";
import { useTreeCamera } from "./useTreeCamera";
import type { CurriculumNode } from "@/lib/curriculum/graph-types";
import { map } from "lodash-es";

/** From how close each size of medal is named (same measure), as in a game tree; the hover card names any of them. */
const NAME_ZOOM: Record<NodeSize, number> = { keystone: 0, notable: 0.3, small: 0.7 };

interface TreeCanvasProps {
  readonly model: CurriculumModel;
  readonly selectedId: string | null;
  readonly onSelect: (id: string | null) => void;
}

/** The whole curriculum as a game's passive tree under a night sky, with the chosen chapter's details beside it. */
export function TreeCanvas({ model, selectedId, onSelect }: TreeCanvasProps) {
  const { palette } = useAtomValue(themeSettingsAtom);
  const { frame, panel, stage, api, moving, ready, depth, wheelHint } = useTreeCamera(selectedId);
  const { hoveredId, isBelow, setHovered } = useHoveredChapter(frame);
  const { status, progress, pathChapters } = model;

  /** Tabbing through the tree carries the camera along, since the frame itself never scrolls. */
  const focusNode = useCallback(
    (id: string) => {
      setHovered(id);
      const { x, y } = nodeCentre(id);
      api.flyTo(x, y);
    },
    [api, setHovered]
  );

  const activeId = hoveredId ?? selectedId;
  const renderChapterMedal = (node: CurriculumNode) => {
    const { id } = node;
    return (
      <TreeNodeButton
        key={id}
        node={node}
        status={status[id]}
        level={progress.levels[id]}
        dimmed={Boolean(pathChapters && !pathChapters.has(id))}
        selected={selectedId === id}
        named={depth >= NAME_ZOOM[nodeSize(node)]}
        onSelect={onSelect}
        onHover={setHovered}
        onFocus={focusNode}
      />
    );
  };
  const chapterMedals = map(CURRICULUM_NODES, renderChapterMedal);

  const stageScene = (
    <>
      <TreeScene />
      <TreeEdges levels={progress.levels} active={activeId} path={pathChapters} />
      <TreeHub model={model} />
      {chapterMedals}
      <HoverCard hoveredId={hoveredId} selectedId={selectedId} isBelow={isBelow} model={model} />
    </>
  );

  return (
    <CanvasShell
      frameRef={frame}
      stageRef={stage}
      palette={palette}
      isReady={ready}
      isMoving={moving}
      isHintShown={wheelHint}
      stage={stageScene}
    >
      <ZoomToolbar api={api} />
      <DetailPanel panelRef={panel} selectedId={selectedId} model={model} onSelect={onSelect} />
    </CanvasShell>
  );
}
