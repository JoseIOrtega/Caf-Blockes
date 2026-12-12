import { useEffect, useRef, useState } from 'react';
import * as Blockly from 'blockly';
import {
  registerCafeBlocks,
  DEFAULT_TOOLBOX,
  CAFE_THEME,
} from '../blocks/cafeBlocks';

registerCafeBlocks();

const TOOLBOX_STYLE_ID = 'cafe-blockly-toolbox-styles';

function ensureToolboxStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById(TOOLBOX_STYLE_ID)) return;

  const style = document.createElement('style');
  style.id = TOOLBOX_STYLE_ID;
  style.textContent = `
    .blocklyToolboxDiv {
      min-width: 118px !important;
    }
    .blocklyToolboxCategory {
      min-height: 38px !important;
      padding: 6px 8px !important;
      display: flex !important;
      align-items: center !important;
      box-sizing: border-box !important;
    }
    .blocklyTreeRow {
      min-height: 34px !important;
      height: auto !important;
      padding-top: 4px !important;
      padding-bottom: 4px !important;
      display: flex !important;
      align-items: center !important;
      box-sizing: border-box !important;
    }
    .blocklyTreeLabel {
      font-size: 14px !important;
      font-weight: 700 !important;
      font-family: sans-serif !important;
      line-height: 1.3 !important;
      height: auto !important;
      overflow: visible !important;
      white-space: nowrap !important;
    }
    .blocklyTrash {
      opacity: 0.72;
    }
    .blocklyTrash:hover {
      opacity: 1;
    }
  `;
  document.head.appendChild(style);
}

function setToolboxVisibilityPreserveBlocks(workspace, visible) {
  if (!workspace) return;
  const toolboxInstance = workspace.getToolbox();
  if (!toolboxInstance || typeof toolboxInstance.setVisible !== 'function') return;

  // 1. Guardamos la posición exacta de cada bloque superior en el lienzo
  const topBlocks =
    typeof workspace.getTopBlocks === 'function'
      ? workspace.getTopBlocks(false)
      : [];
  const savedPositions = topBlocks.map((block) => ({
    block,
    xy: block.getRelativeToSurfaceXY(),
  }));

  // 2. Mostramos u ocultamos el menú lateral y redimensionamos
  toolboxInstance.setVisible(visible);
  if (!visible && typeof workspace.hideChaff === 'function') {
    workspace.hideChaff();
  }

  Blockly.svgResize(workspace);

  // 3. Restauramos cada bloque a su posición exacta sobre la superficie
  savedPositions.forEach(({ block, xy }) => {
    if (!block || block.disposed || !xy) return;
    const currentXY = block.getRelativeToSurfaceXY();
    const dx = xy.x - currentXY.x;
    const dy = xy.y - currentXY.y;
    if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
      block.moveBy(dx, dy);
    }
  });

  workspace.render();
}

function positionTrashcanBottomLeft(workspace, containerEl) {
  if (!workspace || !containerEl) return;

  const trashEl =
    containerEl.querySelector('.blocklyTrash') ||
    workspace.trashcan?.svgGroup_;
  if (!trashEl) return;

  const scale = 0.72;
  const marginLeft = 10;
  const marginBottom = 46;

  const containerRect = containerEl.getBoundingClientRect();
  if (!containerRect.width || !containerRect.height) return;

  const scaledSize = 64 * scale;
  const targetX = Math.max(0, marginLeft);
  const targetY = Math.max(0, containerRect.height - scaledSize - marginBottom);

  trashEl.style.transformOrigin = 'top left';
  trashEl.style.transform = `translate(${targetX}px, ${targetY}px) scale(${scale})`;
}

export default function BlocklyWorkspace({
  workspaceRef,
  toolbox = DEFAULT_TOOLBOX,
  initialBlocks = [],
  levelKey = 0,
}) {
  const blocklyDiv = useRef(null);
  const initialBlocksRef = useRef(initialBlocks);
  const [isToolboxHidden, setIsToolboxHidden] = useState(true);

  useEffect(() => {
    initialBlocksRef.current = initialBlocks;
  }, [initialBlocks]);

  const handleOpenToolbox = () => {
    const ws = workspaceRef.current;
    setIsToolboxHidden(false);
    if (ws) {
      setToolboxVisibilityPreserveBlocks(ws, true);
      requestAnimationFrame(() =>
        positionTrashcanBottomLeft(ws, blocklyDiv.current)
      );
    }
  };

  useEffect(() => {
    ensureToolboxStyles();
    if (!blocklyDiv.current) return;

    const workspace = Blockly.inject(blocklyDiv.current, {
      toolbox,
      theme: CAFE_THEME,
      trashcan: true,
      move: { scrollbars: true, drag: true, wheel: true },
    });

    workspaceRef.current = workspace;
    setIsToolboxHidden(true);
    setToolboxVisibilityPreserveBlocks(workspace, false);

    const onWorkspaceChange = (event) => {
      if (event.type === Blockly.Events.BLOCK_DRAG && event.isStart) {
        setToolboxVisibilityPreserveBlocks(workspace, false);
        setIsToolboxHidden(true);
        requestAnimationFrame(() =>
          positionTrashcanBottomLeft(workspace, blocklyDiv.current)
        );
      }
    };
    workspace.addChangeListener(onWorkspaceChange);

    let extraTimer = null;

    const timer = setTimeout(() => {
      if (!workspaceRef.current) return;
      Blockly.svgResize(workspace);
      setToolboxVisibilityPreserveBlocks(workspace, false);
      requestAnimationFrame(() =>
        positionTrashcanBottomLeft(workspace, blocklyDiv.current)
      );

      const blocksToLoad = initialBlocksRef.current;
      if (Array.isArray(blocksToLoad) && blocksToLoad.length > 0) {
        let prevBlock = null;
        blocksToLoad.forEach((blockType, index) => {
          const block = workspace.newBlock(blockType);
          block.initSvg();
          block.render();

          if (index === 0) {
            block.moveBy(25, 25);
          } else if (
            prevBlock &&
            prevBlock.nextConnection &&
            block.previousConnection
          ) {
            prevBlock.nextConnection.connect(block.previousConnection);
          }

          prevBlock = block;
        });

        workspace.render();
      }

      // Reaplicamos tras 250 ms por si el layout terminaba de acomodarse
      positionTrashcanBottomLeft(workspace, blocklyDiv.current);
      extraTimer = setTimeout(() => {
        if (workspaceRef.current && blocklyDiv.current) {
          Blockly.svgResize(workspace);
          positionTrashcanBottomLeft(workspace, blocklyDiv.current);
        }
      }, 250);
    }, 60);

    return () => {
      clearTimeout(timer);
      if (extraTimer) clearTimeout(extraTimer);
      workspace.removeChangeListener(onWorkspaceChange);
      workspace.dispose();
      if (workspaceRef.current === workspace) {
        workspaceRef.current = null;
      }
    };
  }, [levelKey, toolbox, workspaceRef]);

  return (
    <div
      style={{
        position: 'relative',
        flex: 1,
        width: '100%',
        minHeight: '240px',
        display: 'flex',
      }}
    >
      {isToolboxHidden && (
        <button
          type="button"
          onClick={handleOpenToolbox}
          style={{
            position: 'absolute',
            top: '8px',
            left: '8px',
            zIndex: 20,
            padding: '6px 10px',
            borderRadius: '8px',
            border: '1px solid #6d4c41',
            background: '#fff8e1',
            color: '#3e2723',
            fontWeight: '700',
            fontSize: '12px',
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.18)',
            cursor: 'pointer',
          }}
        >
          ☰ Bloques
        </button>
      )}

      <div
        ref={blocklyDiv}
        style={{ flex: 1, width: '100%', height: '100%', minHeight: '240px' }}
      />
    </div>
  );
}