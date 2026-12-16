"use client";

import React, { useCallback, useState } from "react";
import { useAtomValue } from "jotai";
import { PiArrowsOutSimpleBold, PiMinusBold, PiPlusBold, PiXBold } from "react-icons/pi";
import { CURRICULUM_NODES } from "@/lib/curriculum/graph";
import { themeSettingsAtom } from "@/store/atoms";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { ChapterDetail } from "./ChapterDetail";
import { TreeEdges } from "./TreeEdges";
import { TreeHub } from "./TreeHub";
import { TreeNodeButton } from "./TreeNodeButton";
import { TreeScene } from "./TreeScene";
import { TreeTooltip } from "./TreeTooltip";
import { TREE_WORLD, nodeCentre } from "./geometry";
import { nodeSize, type NodeSize } from "./node-look";
import type { CurriculumModel } from "./useCurriculumModel";
import { useTreeCamera } from "./useTreeCamera";
import { treeCanvas as s } from "./TreeCanvas.styles";

const { tree, inspector } = skilltreeCopy;
/** From how close each size of medal is named (same measure), as in a game tree; the hover card names any of them. */
const NAME_ZOOM: Record<NodeSize, number> = { keystone: 0, notable: 0.3, small: 0.7 };
const STEP = 1.35;

/** The whole curriculum as a game's passive tree under a night sky, with the chosen chapter's details beside it. */
export function TreeCanvas({
  model,
  selectedId,
  onSelect,
}: {
  model: CurriculumModel;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}) {
  const { palette } = useAtomValue(themeSettingsAtom);
  const { frame, panel, api, moving, ready, depth, wheelHint } = useTreeCamera(selectedId);
  const [hovered, setHoveredId] = useState<string | null>(null);
  const [below, setBelow] = useState(false);

  /** Hovering names a chapter; its card drops below it when the chapter sits in the top part of the window. */
  const setHovered = useCallback((id: string | null) => {
    setHoveredId(id);
    const style = frame.current?.style;
    const y = id ? nodeCentre(id).y * Number(style?.getPropertyValue("--k") || 1) + parseFloat(style?.getPropertyValue("--ty") || "0") : 0;
    setBelow(y < (frame.current?.clientHeight ?? 0) * 0.42);
  }, [frame]);

  /** Tabbing through the tree carries the camera along, since the frame itself never scrolls. */
  const focusNode = useCallback(
    (id: string) => {
      setHovered(id);
      const c = nodeCentre(id);
      api.flyTo(c.x, c.y);
    },
    [api, setHovered]
  );

  const active = hovered ?? selectedId;

  return (
    // The tree is always drawn at night: a dark scope in the reader's own palette.
    <div ref={frame} tabIndex={0} aria-label={tree.frameAria} data-mode="dark" data-palette={palette} className={s.frame()}>
      <div className={s.backdrop()} aria-hidden />
      <div className={s.world({ ready, moving })} style={{ width: TREE_WORLD.w, height: TREE_WORLD.h }}>
        <TreeScene />
        <TreeEdges levels={model.progress.levels} active={active} path={model.pathChapters} />
        <TreeHub model={model} />
        {CURRICULUM_NODES.map((n) => (
          <TreeNodeButton
            key={n.id}
            node={n}
            status={model.status[n.id]}
            level={model.progress.levels[n.id]}
            dimmed={Boolean(model.pathChapters && !model.pathChapters.has(n.id))}
            selected={selectedId === n.id}
            named={depth >= NAME_ZOOM[nodeSize(n)]}
            onSelect={onSelect}
            onHover={setHovered}
            onFocus={focusNode}
          />
        ))}
        {hovered && hovered !== selectedId && (
          <TreeTooltip id={hovered} status={model.status[hovered]} level={model.progress.levels[hovered]} below={below} />
        )}
      </div>
      <div className={s.vignette()} aria-hidden />

      <div data-map-ui className={s.toolbar()}>
        <button type="button" className={s.tool()} aria-label={tree.zoomInAria} onClick={() => api.zoomBy(STEP)}>
          <PiPlusBold className="h-4 w-4" />
        </button>
        <button type="button" className={s.tool()} aria-label={tree.zoomOutAria} onClick={() => api.zoomBy(1 / STEP)}>
          <PiMinusBold className="h-4 w-4" />
        </button>
        <button type="button" className={s.tool()} aria-label={tree.resetAria} onClick={() => api.reset()}>
          <PiArrowsOutSimpleBold className="h-4 w-4" />
        </button>
      </div>

      {selectedId && (
        <aside ref={panel} data-map-ui className={s.panel()}>
          <button type="button" className={s.close()} aria-label={inspector.closeAria} onClick={() => onSelect(null)}>
            <PiXBold className="h-3.5 w-3.5" />
          </button>
          <ChapterDetail id={selectedId} model={model} onSelect={onSelect} />
        </aside>
      )}

      <div className={s.hint({ shown: wheelHint })} role="status">
        {wheelHint ? tree.wheelHint : ""}
      </div>
    </div>
  );
}
