"use client";

import React, { useCallback } from "react";
import { useAtomValue } from "jotai";
import { IN_TAB_ORDER, IS_HIDDEN_FROM_READERS, STATUS_ROLE } from "@/components/ui/attributes";
import { CURRICULUM_NODES } from "@/lib/curriculum/graph";
import { themeSettingsAtom } from "@/store/atoms";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { DetailPanel, HoverCard, ZoomToolbar, useHoveredChapter } from "./TreeCanvasParts";
import { TreeEdges } from "./TreeEdges";
import { TreeHub } from "./TreeHub";
import { TreeNodeButton } from "./TreeNodeButton";
import { TreeScene } from "./TreeScene";
import { TREE_WORLD, nodeCentre } from "./geometry";
import { nodeSize, type NodeSize } from "./node-look";
import type { CurriculumModel } from "./useCurriculumModel";
import { useTreeCamera } from "./useTreeCamera";
import { treeCanvas as treeCanvasStyles } from "./TreeCanvas.styles";
import type { CurriculumNode } from "@/lib/curriculum/graph-types";

const { tree } = skilltreeCopy;
/** From how close each size of medal is named (same measure), as in a game tree; the hover card names any of them. */
const NAME_ZOOM: Record<NodeSize, number> = { keystone: 0, notable: 0.3, small: 0.7 };
/** The tree is always drawn at night: a dark scope in the reader's own palette. */
const NIGHT_MODE = "dark";
const WORLD_STYLE = { width: TREE_WORLD.width, height: TREE_WORLD.height };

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
  const wheelHintText = wheelHint ? tree.wheelHint : "";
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
  const chapterMedals = CURRICULUM_NODES.map(renderChapterMedal);

  return (
    <div
      ref={frame}
      tabIndex={IN_TAB_ORDER}
      aria-label={tree.frameAria}
      data-mode={NIGHT_MODE}
      data-palette={palette}
      className={treeCanvasStyles.frame()}
    >
      <div className={treeCanvasStyles.backdrop()} aria-hidden={IS_HIDDEN_FROM_READERS} />
      <div ref={stage} className={treeCanvasStyles.world({ ready, moving })} style={WORLD_STYLE}>
        <TreeScene />
        <TreeEdges levels={progress.levels} active={activeId} path={pathChapters} />
        <TreeHub model={model} />
        {chapterMedals}
        <HoverCard hoveredId={hoveredId} selectedId={selectedId} isBelow={isBelow} model={model} />
      </div>
      <div className={treeCanvasStyles.vignette()} aria-hidden={IS_HIDDEN_FROM_READERS} />

      <ZoomToolbar api={api} />

      <DetailPanel panelRef={panel} selectedId={selectedId} model={model} onSelect={onSelect} />

      <div className={treeCanvasStyles.hint({ shown: wheelHint })} role={STATUS_ROLE}>
        {wheelHintText}
      </div>
    </div>
  );
}
