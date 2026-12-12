import { DIR_ARROWS } from '../engine/gameEngine';

function getHintArrow(from, to) {
  if (!to) return '★';
  if (to.x > from.x) return '➡️';
  if (to.x < from.x) return '⬅️';
  if (to.y > from.y) return '⬇️';
  if (to.y < from.y) return '⬆️';
  return '•';
}

export default function FarmGrid({
  gridSize,
  player,
  targets,
  obstacles = [],
  collectedCoords = [],
  hintPath = [],
  showHint = false,
  onShowHint,
  statusMsg,
  isRunning,
  onRun,
  onReset,
}) {
  const isCollected = (x, y) =>
    collectedCoords.some((item) => item.x === x && item.y === y);

  const isTarget = (x, y) =>
    targets.some((item) => item.x === x && item.y === y);

  const isObstacle = (x, y) =>
    obstacles.some((item) => item.x === x && item.y === y);

  // 1. Omitimos la casilla donde está el recolector para que la guía arranque una casilla adelante
  const visibleHintPath = hintPath.filter(
    (p) => !(p.x === player.x && p.y === player.y)
  );

  return (
    <div
      style={{
        padding: '10px',
        background: '#efebe9',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '8px',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `42px repeat(${gridSize}, 44px)`,
          gap: '4px',
          alignItems: 'center',
        }}
      >
        {Array.from({ length: gridSize }).map((_, y) => (
          <div
            key={`row-group-${y}`}
            style={{ display: 'contents' }}
          >
            <div
              style={{
                width: '42px',
                height: '44px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '10.5px',
                fontWeight: '700',
                color: '#5d4037',
                background: '#ffe082',
                borderRadius: '6px',
                border: '1px solid #d7ccc8',
                boxSizing: 'border-box',
                userSelect: 'none',
                whiteSpace: 'nowrap',
              }}
            >
              Fila {y}
            </div>

            {Array.from({ length: gridSize }).map((__, x) => {
              const idx = y * gridSize + x;
              const hasPlayer = player.x === x && player.y === y;
              const hasTarget = isTarget(x, y);
              const alreadyCollected = isCollected(x, y);
              const hasObstacle = isObstacle(x, y);

              // 2. Buscamos la posición de la celda dentro de visibleHintPath
              const hintIndex = showHint
                ? visibleHintPath.findIndex((p) => p.x === x && p.y === y)
                : -1;
              const nextHint =
                hintIndex !== -1 && visibleHintPath[hintIndex + 1]
                  ? visibleHintPath[hintIndex + 1]
                  : null;

              return (
                <div
                  key={idx}
                  style={{
                    position: 'relative',
                    width: '44px',
                    height: '44px',
                    borderRadius: '6px',
                    background:
                      hintIndex !== -1 && !hasObstacle && !hasPlayer
                        ? '#fff59d'
                        : hasObstacle
                        ? '#bcaaa4'
                        : (x + y) % 2 === 0
                        ? '#a5d6a7'
                        : '#81c784',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '18px',
                    border:
                      hintIndex !== -1 && !hasPlayer
                        ? '2px dashed #f57f17'
                        : '1px solid #558b2f',
                    boxSizing: 'border-box',
                  }}
                >
                  {hasPlayer ? (
                    <span>
                      🧑‍🌾
                      <span style={{ fontSize: '13px' }}>
                        {DIR_ARROWS[player.dir]}
                      </span>
                    </span>
                  ) : hasObstacle ? (
                    '💧'
                  ) : hasTarget && !alreadyCollected ? (
                    '🍒'
                  ) : hasTarget && alreadyCollected ? (
                    '✅'
                  ) : hintIndex !== -1 ? (
                    <span style={{ fontSize: '15px' }}>
                      {getHintArrow(visibleHintPath[hintIndex], nextHint)}
                    </span>
                  ) : (
                    ''
                  )}

                  {/* 3. Flechita en esquina solo si no hay jugador y sí hay obstáculo o cereza */}
                  {hintIndex !== -1 && !hasPlayer && (hasObstacle || hasTarget) && (
                    <span
                      style={{
                        position: 'absolute',
                        top: '1px',
                        right: '2px',
                        fontSize: '12px',
                        lineHeight: 1,
                        pointerEvents: 'none',
                      }}
                    >
                      {getHintArrow(visibleHintPath[hintIndex], nextHint)}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div
        style={{
          width: '100%',
          background: '#fffdf7',
          border: '1px solid #d7ccc8',
          borderRadius: '10px',
          padding: '7px 10px',
          fontSize: '14px',
          fontWeight: '600',
          lineHeight: '1.35',
          color: '#3e2723',
          textAlign: 'center',
          minHeight: '36px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxSizing: 'border-box',
        }}
      >
        {statusMsg}
      </div>

      <div
        style={{
          display: 'flex',
          gap: '8px',
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}
      >
        <button
          type="button"
          onClick={onRun}
          disabled={isRunning}
          style={{
            padding: '9px 15px',
            background: '#2e7d32',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            fontWeight: 'bold',
            fontSize: '13.5px',
            cursor: 'pointer',
          }}
        >
          ▶ Ejecutar
        </button>
        <button
          type="button"
          onClick={onReset}
          style={{
            padding: '9px 15px',
            background: '#6d4c41',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            fontWeight: 'bold',
            fontSize: '13.5px',
            cursor: 'pointer',
          }}
        >
          ↺ Reiniciar
        </button>
        {hintPath.length > 0 && onShowHint && (
          <button
            type="button"
            onClick={onShowHint}
            disabled={isRunning}
            style={{
              padding: '9px 13px',
              background: '#f57f17',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 'bold',
              fontSize: '13.5px',
              cursor: 'pointer',
            }}
          >
            🧭 Ver ruta
          </button>
        )}
      </div>
    </div>
  );
}