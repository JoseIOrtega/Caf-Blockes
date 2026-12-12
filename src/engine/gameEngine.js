export const DIRS = ['N', 'E', 'S', 'O'];
export const DIR_ARROWS = { N: '⬆️', E: '➡️', S: '⬇️', O: '⬅️' };

export function getNextPosition(pos) {
  let { x, y, dir } = pos;
  if (dir === 'E') x += 1;
  if (dir === 'O') x -= 1;
  if (dir === 'N') y -= 1;
  if (dir === 'S') y += 1;
  return { x, y, dir };
}

export function rotateDir(currentDir, turn) {
  const idx = DIRS.indexOf(currentDir);
  if (turn === 'right') return DIRS[(idx + 1) % DIRS.length];
  return DIRS[(idx - 1 + DIRS.length) % DIRS.length];
}

function parseChain(startBlock) {
  const actions = [];
  let current = startBlock;

  while (current) {
    if (current.type === 'avanzar_cafetal') {
      actions.push('avanzar');
    } else if (current.type === 'girar_izquierda') {
      actions.push('girar_izq');
    } else if (current.type === 'girar_derecha') {
      actions.push('girar_der');
    } else if (current.type === 'recolectar_cereza') {
      actions.push('recolectar');
    } else if (current.type === 'repetir_veces') {
      const times = Number(current.getFieldValue('TIMES')) || 1;
      const doInput = current.getInput('DO');
      const innerFirstBlock =
        doInput && doInput.connection ? doInput.connection.targetBlock() : null;
      const innerActions = parseChain(innerFirstBlock);

      for (let i = 0; i < times; i++) {
        actions.push(...innerActions);
      }
    }

    current = current.getNextBlock();
  }

  return actions;
}

export function extractActionsFromWorkspace(workspace) {
  const topBlocks = workspace.getTopBlocks(true);
  if (topBlocks.length === 0) return [];
  return parseChain(topBlocks[0]);
}

export function hasBlockType(workspace, blockType) {
  if (!workspace || !blockType) return true;
  const allBlocks = workspace.getAllBlocks(false);
  return allBlocks.some((b) => b.type === blockType);
}

export function evaluateLevelRun(level, actions, workspace) {
  const totalTargets = level.targets.length;

  // 1. Verificar bloque obligatorio (si aplica)
  if (level.requiredBlock && !hasBlockType(workspace, level.requiredBlock)) {
    return {
      ok: false,
      reason: 'missing_required_block',
      message:
        'Llegaste bien, pero en este reto debes usar el bloque "Repetir" para practicar el patrón.',
      collectedCount: 0,
      totalTargets,
    };
  }

  let pos = { ...level.startPos };
  const collectedIndices = [];

  const isObstacle = (x, y) =>
    (level.obstacles || []).some((obs) => obs.x === x && obs.y === y);

  const findTargetIndex = (x, y) =>
    (level.targets || []).findIndex((t) => t.x === x && t.y === y);

  // 2. Simular movimiento y recolección, detectando choques o salida del mapa
  for (const action of actions) {
    if (action === 'avanzar') {
      const next = getNextPosition(pos);
      if (
        next.x < 0 ||
        next.x >= level.gridSize ||
        next.y < 0 ||
        next.y >= level.gridSize
      ) {
        return {
          ok: false,
          reason: 'out_of_bounds',
          message:
            '¡Cuidado! El recolector intentó salirse del lindero del cafetal.',
          collectedCount: collectedIndices.length,
          totalTargets,
        };
      }
      if (isObstacle(next.x, next.y)) {
        return {
          ok: false,
          reason: 'obstacle',
          message:
            '¡Ups! Te topaste con una zona encharcada (💧). Busca otro camino.',
          collectedCount: collectedIndices.length,
          totalTargets,
        };
      }
      pos = next;
    } else if (action === 'girar_izq') {
      pos = { ...pos, dir: rotateDir(pos.dir, 'left') };
    } else if (action === 'girar_der') {
      pos = { ...pos, dir: rotateDir(pos.dir, 'right') };
    } else if (action === 'recolectar') {
      const tIdx = findTargetIndex(pos.x, pos.y);
      if (tIdx !== -1 && !collectedIndices.includes(tIdx)) {
        collectedIndices.push(tIdx);
      }
    }
  }

  // 3. Verificar si faltaron cerezas por recolectar
  if (collectedIndices.length < totalTargets) {
    const missing = totalTargets - collectedIndices.length;
    return {
      ok: false,
      reason: 'missing_targets',
      message: `Casi lo logras: te falta recolectar ${missing} ${
        missing === 1 ? 'cereza madura' : 'cerezas maduras'
      }.`,
      collectedCount: collectedIndices.length,
      totalTargets,
    };
  }

  // 4. Verificar orden de recolección si orderedTargets es true
  if (level.orderedTargets) {
    const isExactOrder = collectedIndices.every(
      (targetIdx, stepIdx) => targetIdx === stepIdx
    );
    if (!isExactOrder) {
      return {
        ok: false,
        reason: 'wrong_order',
        message:
          'Recogiste las cerezas en otro orden. ¡Sigue el orden indicado!',
        collectedCount: collectedIndices.length,
        totalTargets,
      };
    }
  }

  return {
    ok: true,
    reason: 'success',
    message: '¡Excelente trabajo! Objetivo cumplido.',
    collectedCount: collectedIndices.length,
    totalTargets,
  };
}