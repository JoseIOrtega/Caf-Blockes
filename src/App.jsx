import { useEffect, useMemo, useRef, useState } from 'react';
import { LEVELS } from './levels/levelsData';
import {
  getNextPosition,
  rotateDir,
  extractActionsFromWorkspace,
  hasBlockType,
} from './engine/gameEngine';
import FarmGrid from './components/FarmGrid';
import BlocklyWorkspace from './components/BlocklyWorkspace';

import portadaCafe from './assets/portada-cafe.png';

const STORAGE_KEY = 'cafebloques_progress_v1';

function loadSavedProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        maxUnlockedIndex: 0,
        lastLevelIndex: 0,
        starsByLevel: {},
        achievements: [],
      };
    }
    const parsed = JSON.parse(raw);
    const maxUnlockedIndex =
      typeof parsed.maxUnlockedIndex === 'number'
        ? Math.min(Math.max(0, parsed.maxUnlockedIndex), LEVELS.length - 1)
        : 0;

    const rawLastLevel =
      typeof parsed.lastLevelIndex === 'number'
        ? parsed.lastLevelIndex
        : maxUnlockedIndex;

    return {
      maxUnlockedIndex,
      lastLevelIndex: Math.min(Math.max(0, rawLastLevel), maxUnlockedIndex),
      starsByLevel: parsed.starsByLevel || {},
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
    };
  } catch {
    return {
      maxUnlockedIndex: 0,
      lastLevelIndex: 0,
      starsByLevel: {},
      achievements: [],
    };
  }
}

function calculateStars(level, blockCount) {
  const optimal = level.optimalBlocks || 6;
  if (blockCount <= optimal) return 3;
  if (blockCount <= optimal + 3) return 2;
  return 1;
}

function InstructionsModal({ onClose }) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(30, 20, 15, 0.72)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        zIndex: 1000,
      }}
    >
      <div
        style={{
          background: '#fff8e1',
          borderRadius: '18px',
          padding: '20px',
          maxWidth: '370px',
          width: '100%',
          boxShadow: '0 10px 28px rgba(0,0,0,0.28)',
          border: '1px solid rgba(62, 39, 35, 0.12)',
          color: '#3e2723',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          maxHeight: '85vh',
          overflowY: 'auto',
        }}
      >
        <h2 style={{ margin: 0, fontSize: '18px', textAlign: 'center' }}>
          🌱 ¿Cómo jugar CaféBloques?
        </h2>

        <div style={{ fontSize: '13px', lineHeight: '1.45' }}>
          <p style={{ margin: '0 0 8px 0' }}>
            <strong>1. Arma tu camino con bloques:</strong> Abre las categorías
            (<em>Movimiento</em>, <em>Cosecha</em> y <em>Bucles</em>) y encaja
            los bloques para guiar al recolector 🧑‍🌾 hasta las cerezas maduras 🍒.
          </p>
          <p style={{ margin: '0 0 8px 0' }}>
            <strong>2. Evita los obstáculos:</strong> No pises los charcos 💧 ni
            te salgas del borde de la finca.
          </p>
          <p style={{ margin: '0 0 8px 0' }}>
            <strong>3. ¿Cómo se ganan las 3 estrellas ⭐?</strong>
          </p>
          <ul style={{ margin: '0 0 8px 18px', padding: 0 }}>
            <li>
              <strong>⭐⭐⭐ (3 estrellas):</strong> Resuelves el reto usando la
              cantidad ideal de bloques y sin dejar bloques sueltos.
            </li>
            <li>
              <strong>⭐⭐ (2 estrellas):</strong> Lo completas con unos pocos
              bloques extra.
            </li>
            <li>
              <strong>⭐ (1 estrella):</strong> Lo completas con más bloques;
              puedes repetirlo cuando quieras para mejorar tu puntaje.
            </li>
          </ul>
          <p style={{ margin: 0 }}>
            <strong>4. Botones de ayuda:</strong> Usa <strong>🧭 Ver ruta</strong>{' '}
            para ver una guía y <strong>↺ Reiniciar</strong> para volver a empezar
            el nivel.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          style={{
            padding: '11px 16px',
            background: '#2e7d32',
            color: '#fff',
            border: 'none',
            borderBottom: '3px solid #1b5e20',
            borderRadius: '11px',
            fontWeight: 'bold',
            fontSize: '14px',
            cursor: 'pointer',
          }}
        >
          ¡Entendido!
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const saved = useMemo(() => loadSavedProgress(), []);

  const [showWelcome, setShowWelcome] = useState(true);
  const [showInstructions, setShowInstructions] = useState(false);
  const [showVictoryModal, setShowVictoryModal] = useState(false);

  const [levelIndex, setLevelIndex] = useState(saved.lastLevelIndex);
  const [maxUnlockedIndex, setMaxUnlockedIndex] = useState(saved.maxUnlockedIndex);
  const [starsByLevel, setStarsByLevel] = useState(saved.starsByLevel);
  const [achievements, setAchievements] = useState(saved.achievements);
  const [lastEarnedStars, setLastEarnedStars] = useState(0);

  const currentLevel = LEVELS[levelIndex];
  const workspaceRef = useRef(null);

  const [player, setPlayer] = useState(currentLevel.startPos);
  const [collectedCoords, setCollectedCoords] = useState([]);
  const [statusMsg, setStatusMsg] = useState(currentLevel.description);
  const [isRunning, setIsRunning] = useState(false);
  const [levelCompleted, setLevelCompleted] = useState(false);
  const [showHint, setShowHint] = useState(false);

  // Guardar progreso y último nivel en LocalStorage cada vez que cambie
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          maxUnlockedIndex,
          lastLevelIndex: levelIndex,
          starsByLevel,
          achievements,
        })
      );
    } catch {
      // Si LocalStorage no está disponible, la app sigue funcionando en memoria
    }
  }, [maxUnlockedIndex, levelIndex, starsByLevel, achievements]);

  // Ocultar automáticamente la pista visual tras 3 segundos
  useEffect(() => {
    if (showWelcome || !showHint) return;

    const timer = setTimeout(() => {
      setShowHint(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, [showHint, showWelcome]);

  const prepareLevel = (index) => {
    const lvl = LEVELS[index];
    setIsRunning(false);
    setLevelCompleted(false);
    setShowVictoryModal(false);
    setLastEarnedStars(0);
    setPlayer(lvl.startPos);
    setCollectedCoords([]);
    setStatusMsg(lvl.description);
    setShowHint(Boolean(lvl?.hintPath?.length));
  };

  const handleResetProgress = () => {
    if (isRunning) return;
    const confirmed = window.confirm(
      '¿Quieres borrar todo tu progreso (estrellas, logros y niveles desbloqueados) para jugar todos los niveles desde el principio?'
    );
    if (!confirmed) return;

    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignorar si no está disponible LocalStorage
    }

    setMaxUnlockedIndex(0);
    setStarsByLevel({});
    setAchievements([]);
    setLastEarnedStars(0);
    setLevelIndex(0);
    prepareLevel(0);
  };

  const totalStars = useMemo(
    () => Object.values(starsByLevel).reduce((acc, val) => acc + (Number(val) || 0), 0),
    [starsByLevel]
  );

  const completedLevelsCount = useMemo(
    () => Object.values(starsByLevel).filter((s) => Number(s) > 0).length,
    [starsByLevel]
  );

  const handleShowHintAgain = () => {
    if (!currentLevel?.hintPath?.length || isRunning) return;
    setShowHint(true);
  };

  const goToLevel = (index) => {
    if (isRunning) return;
    if (index >= 0 && index < LEVELS.length && index <= maxUnlockedIndex) {
      setLevelIndex(index);
      prepareLevel(index);
    }
  };

  const handleReset = () => {
    if (isRunning) return;
    prepareLevel(levelIndex);
  };

  const unlockAchievements = (completedLevel, usedLoop, updatedStarsMap) => {
    setAchievements((prev) => {
      const next = new Set(prev);
      next.add('Primer Paso Cafetero');
      if (usedLoop) {
        next.add('Maestro de Patrones');
      }

      const skillLevels = LEVELS.filter((l) => l.skill === completedLevel.skill);
      const completedAllInSkill = skillLevels.every(
        (l) => (updatedStarsMap[l.id] || 0) > 0
      );
      if (completedAllInSkill) {
        next.add(`Experto en ${completedLevel.skill}`);
      }

      return Array.from(next);
    });
  };

  const handleRun = async () => {
    if (!workspaceRef.current || isRunning) return;

    const actions = extractActionsFromWorkspace(workspaceRef.current);
    if (actions.length === 0) {
      setStatusMsg('Arrastra bloques a la zona de trabajo antes de ejecutar.');
      return;
    }

    setIsRunning(true);
    setLevelCompleted(false);
    setShowVictoryModal(false);
    setLastEarnedStars(0);
    setCollectedCoords([]);
    setShowHint(false);

    let currentPos = { ...currentLevel.startPos };
    const collected = [];
    const collectedOrderIndices = [];
    setPlayer(currentPos);
    setStatusMsg('Ejecutando instrucciones...');

    for (let i = 0; i < actions.length; i++) {
      await new Promise((res) => setTimeout(res, 420));
      const action = actions[i];

      if (action === 'avanzar') {
        const nextPos = getNextPosition(currentPos);
        if (
          nextPos.x < 0 ||
          nextPos.x >= currentLevel.gridSize ||
          nextPos.y < 0 ||
          nextPos.y >= currentLevel.gridSize
        ) {
          setStatusMsg('¡Cuidado! Te saliste del lindero de la finca. Revisa tu ruta.');
          setIsRunning(false);
          return;
        }

        const hitObstacle = (currentLevel.obstacles || []).some(
          (obs) => obs.x === nextPos.x && obs.y === nextPos.y
        );

        if (hitObstacle) {
          setStatusMsg('¡Ups! Pisaste una zona encharcada (💧). Busca una ruta alternativa.');
          setIsRunning(false);
          return;
        }

        currentPos = nextPos;
        setPlayer(currentPos);
      } else if (action === 'girar_izq') {
        currentPos = { ...currentPos, dir: rotateDir(currentPos.dir, 'left') };
        setPlayer(currentPos);
      } else if (action === 'girar_der') {
        currentPos = { ...currentPos, dir: rotateDir(currentPos.dir, 'right') };
        setPlayer(currentPos);
      } else if (action === 'recolectar') {
        const targetIndex = currentLevel.targets.findIndex(
          (t) => t.x === currentPos.x && t.y === currentPos.y
        );
        const alreadyDone = collected.some(
          (c) => c.x === currentPos.x && c.y === currentPos.y
        );

        if (targetIndex !== -1 && !alreadyDone) {
          collected.push({ x: currentPos.x, y: currentPos.y });
          collectedOrderIndices.push(targetIndex);
          setCollectedCoords([...collected]);
        } else {
          setStatusMsg('Intentaste recolectar, pero aquí no hay cereza madura.');
        }
      }
    }

    if (collected.length < currentLevel.targets.length) {
      const faltan = currentLevel.targets.length - collected.length;
      setStatusMsg(
        `Aún falta recolectar ${faltan} ${
          faltan === 1 ? 'cereza madura' : 'cerezas maduras'
        }. Revisa tu secuencia.`
      );
      setIsRunning(false);
      return;
    }

    if (currentLevel.orderedTargets) {
      const ordenCorrecto = collectedOrderIndices.every(
        (targetIdx, idx) => targetIdx === idx
      );
      if (!ordenCorrecto) {
        setStatusMsg(
          'Recogiste las cerezas en otro orden. ¡Sigue el orden indicado!'
        );
        setIsRunning(false);
        return;
      }
    }

    const usedLoop = hasBlockType(workspaceRef.current, 'repetir_veces');

    if (
      currentLevel.requiredBlock &&
      !hasBlockType(workspaceRef.current, currentLevel.requiredBlock)
    ) {
      setStatusMsg(
        'Llegaste bien, pero en este reto debes usar el bloque "Repetir" para practicar el patrón.'
      );
      setIsRunning(false);
      return;
    }

    const blockCount = workspaceRef.current.getAllBlocks(false).length;
    const earned = calculateStars(currentLevel, blockCount);
    const updatedStarsMap = {
      ...starsByLevel,
      [currentLevel.id]: Math.max(starsByLevel[currentLevel.id] || 0, earned),
    };

    setStarsByLevel(updatedStarsMap);
    setLastEarnedStars(earned);
    setMaxUnlockedIndex((prev) =>
      Math.max(prev, Math.min(levelIndex + 1, LEVELS.length - 1))
    );
    unlockAchievements(currentLevel, usedLoop, updatedStarsMap);
    setLevelCompleted(true);
    setShowVictoryModal(true);
    setStatusMsg(`¡Excelente! ${currentLevel.title} completado (+${earned} ⭐).`);
    setIsRunning(false);
  };

  const currentLevelStars = starsByLevel[currentLevel.id] || 0;
  const isFinalLevel = levelIndex === LEVELS.length - 1;

  if (showWelcome) {
    return (
      <div
        style={{
          maxWidth: '420px',
          margin: '0 auto',
          minHeight: '100vh',
          backgroundImage: `linear-gradient(180deg, rgba(62, 39, 35, 0.05) 0%, rgba(62, 39, 35, 0.12) 60%, rgba(255, 248, 225, 0.35) 100%), url(${portadaCafe})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center top',
          backgroundRepeat: 'no-repeat',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-end',
          padding: '16px 16px 20px 16px',
          fontFamily: 'sans-serif',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            background: 'rgba(255, 253, 247, 0.62)',
            backdropFilter: 'blur(5px)',
            WebkitBackdropFilter: 'blur(5px)',
            borderRadius: '24px',
            padding: '18px 16px 16px 16px',
            width: '100%',
            boxShadow: '0 14px 32px rgba(30, 20, 15, 0.24)',
            border: '1px solid rgba(255, 255, 255, 0.65)',
            textAlign: 'center',
            color: '#3e2723',
            textShadow: '0 1px 2px rgba(255, 253, 247, 0.85)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <span
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '14px',
                background: 'rgba(255, 248, 225, 0.92)',
                border: '1px solid #ffe082',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '21px',
              }}
            >
              ☕
            </span>
            <span
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '16px',
                background: 'rgba(232, 245, 233, 0.92)',
                border: '1px solid #a5d6a7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '23px',
              }}
            >
              🌱
            </span>
            <span
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '14px',
                background: 'rgba(239, 235, 233, 0.92)',
                border: '1px solid #d7ccc8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '21px',
              }}
            >
              🧑‍🌾
            </span>
          </div>

          <div>
            <h1
              style={{
                margin: '0 0 4px 0',
                fontSize: '25px',
                fontWeight: '800',
                letterSpacing: '-0.3px',
                color: '#2e7d32',
              }}
            >
              CaféBloques
            </h1>
            <p
              style={{
                margin: 0,
                fontSize: '13.5px',
                fontWeight: '500',
                color: '#3e2723',
                lineHeight: '1.4',
              }}
            >
              Aprende a programar paso a paso ayudando a recoger las mejores
              cerezas de café de la finca.
            </p>
          </div>

          <div
            style={{
              background: 'rgba(255, 248, 225, 0.68)',
              border: '1px solid rgba(255, 224, 130, 0.9)',
              borderRadius: '14px',
              padding: '9px 8px',
              fontSize: '12px',
              display: 'grid',
              gridTemplateColumns: '1fr 1px 1.2fr 1px 1fr',
              alignItems: 'center',
            }}
          >
            <span style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <strong style={{ fontSize: '13.5px', color: '#3e2723' }}>
                ⭐ {totalStars}
              </strong>
              <span style={{ fontSize: '11.5px', color: '#5d4037' }}>
                / {LEVELS.length * 3}
              </span>
            </span>

            <span style={{ height: '24px', background: '#ffe082' }} />

            <span style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <strong style={{ fontSize: '13.5px', color: '#3e2723' }}>
                🍒 {completedLevelsCount}
              </strong>
              <span style={{ fontSize: '11.5px', color: '#5d4037' }}>
                / {LEVELS.length} retos
              </span>
            </span>

            <span style={{ height: '24px', background: '#ffe082' }} />

            <span style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <strong style={{ fontSize: '13.5px', color: '#3e2723' }}>
                🏆 {achievements.length}
              </strong>
              <span style={{ fontSize: '11.5px', color: '#5d4037' }}>logros</span>
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button
              type="button"
              onClick={() => {
                prepareLevel(levelIndex);
                setShowWelcome(false);
              }}
              style={{
                padding: '13px 18px',
                background: '#2e7d32',
                color: '#fff',
                border: 'none',
                borderBottom: '3px solid #1b5e20',
                borderRadius: '13px',
                fontWeight: 'bold',
                fontSize: '16px',
                cursor: 'pointer',
                boxShadow: '0 6px 14px rgba(46,125,50,0.28)',
              }}
            >
              {completedLevelsCount > 0 ? '▶ Continuar cosecha' : '▶ ¡Empezar a jugar!'}
            </button>

            <button
              type="button"
              onClick={() => setShowInstructions(true)}
              style={{
                padding: '10px 16px',
                background: 'rgba(255, 248, 225, 0.92)',
                color: '#3e2723',
                border: '1px solid #d7ccc8',
                borderBottom: '2px solid #bcaaa4',
                borderRadius: '12px',
                fontWeight: 'bold',
                fontSize: '13.5px',
                cursor: 'pointer',
              }}
            >
              ❓ ¿Cómo se juega y puntúa?
            </button>
          </div>
        </div>

        {showInstructions && (
          <InstructionsModal onClose={() => setShowInstructions(false)} />
        )}
      </div>
    );
  }

  return (
    <div
      style={{
        maxWidth: '420px',
        margin: '0 auto',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'sans-serif',
        position: 'relative',
      }}
    >
      <header
        style={{
          padding: '10px 12px',
          background: '#3e2723',
          color: '#fff',
          fontWeight: 'bold',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', flex: 1, minWidth: 0 }}>
          <span
            style={{
              fontSize: '14px',
              lineHeight: '1.25',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {currentLevel.title}
          </span>
          <span style={{ fontSize: '12.5px', color: '#ffe082', fontWeight: '600' }}>
            ⭐ {totalStars}/{LEVELS.length * 3} · 🏆 {achievements.length} ·{' '}
            {'★'.repeat(currentLevelStars) || 'sin ⭐'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowInstructions(true)}
          title="Instrucciones"
          style={{
            padding: '6px 10px',
            borderRadius: '8px',
            border: 'none',
            background: '#ffe082',
            color: '#3e2723',
            fontWeight: 'bold',
            fontSize: '14px',
            cursor: 'pointer',
          }}
        >
          ❓
        </button>

        <select
          value={levelIndex}
          disabled={isRunning}
          onChange={(e) => goToLevel(Number(e.target.value))}
          style={{
            padding: '6px 8px',
            borderRadius: '8px',
            border: 'none',
            background: '#fff8e1',
            color: '#3e2723',
            fontWeight: 'bold',
            fontSize: '13px',
          }}
        >
          {LEVELS.map((lvl, idx) => {
            const locked = idx > maxUnlockedIndex;
            const lvlStars = starsByLevel[lvl.id] || 0;
            return (
              <option key={lvl.id} value={idx} disabled={locked}>
                Nv.{lvl.id} {locked ? '🔒' : lvlStars > 0 ? `(${lvlStars}⭐)` : ''}
              </option>
            );
          })}
        </select>
      </header>

      <FarmGrid
        gridSize={currentLevel.gridSize}
        player={player}
        targets={currentLevel.targets}
        obstacles={currentLevel.obstacles}
        collectedCoords={collectedCoords}
        hintPath={currentLevel.hintPath}
        showHint={showHint}
        onShowHint={handleShowHintAgain}
        statusMsg={statusMsg}
        isRunning={isRunning}
        onRun={handleRun}
        onReset={handleReset}
      />

      {levelCompleted && levelIndex < LEVELS.length - 1 && !showVictoryModal && (
        <div
          style={{
            padding: '8px 12px',
            background: '#e8f5e9',
            borderTop: '1px solid #a5d6a7',
            borderBottom: '1px solid #a5d6a7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
          }}
        >
          <span style={{ fontSize: '12px', color: '#1b5e20', fontWeight: 'bold' }}>
            Ganaste {'⭐'.repeat(lastEarnedStars)}
          </span>
          <button
            type="button"
            onClick={() => goToLevel(levelIndex + 1)}
            style={{
              padding: '8px 16px',
              background: '#1b5e20',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 'bold',
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            Siguiente reto →
          </button>
        </div>
      )}

      {showVictoryModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(30, 20, 15, 0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 999,
          }}
        >
          <div
            style={{
              background: '#fffdf7',
              borderRadius: '20px',
              padding: '22px 18px',
              maxWidth: '350px',
              width: '100%',
              textAlign: 'center',
              color: '#3e2723',
              boxShadow: '0 10px 28px rgba(0,0,0,0.3)',
              border: '1px solid rgba(62, 39, 35, 0.1)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div style={{ fontSize: '42px', lineHeight: 1 }}>
              {isFinalLevel ? '🏆🎉☕' : '🎉🍒⭐'}
            </div>

            <h2 style={{ margin: 0, fontSize: '20px', color: '#2e7d32' }}>
              {isFinalLevel
                ? '¡Completaste toda la finca!'
                : '¡Lo lograste, recolector!'}
            </h2>

            <div style={{ fontSize: '24px', letterSpacing: '4px' }}>
              {'⭐'.repeat(lastEarnedStars)}
              {'☆'.repeat(3 - lastEarnedStars)}
            </div>

            <p style={{ margin: 0, fontSize: '13px', lineHeight: '1.4' }}>
              {isFinalLevel
                ? `Terminaste los ${LEVELS.length} retos y llevas ${totalStars} de ${
                    LEVELS.length * 3
                  } estrellas. ¡Eres un maestro cafetero!`
                : lastEarnedStars === 3
                ? '¡Puntaje perfecto! Usaste una ruta muy limpia con pocos bloques.'
                : '¡Muy bien! Si quieres ganar las 3 estrellas, intenta resolverlo con menos bloques o sin dejar bloques sueltos.'}
            </p>

            <div
              style={{
                display: 'flex',
                gap: '8px',
                justifyContent: 'center',
                flexWrap: 'wrap',
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setShowVictoryModal(false);
                  handleReset();
                }}
                style={{
                  padding: '9px 14px',
                  background: '#fff8e1',
                  color: '#3e2723',
                  border: '1px solid #d7ccc8',
                  borderBottom: '2px solid #bcaaa4',
                  borderRadius: '10px',
                  fontWeight: 'bold',
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                ↺ Mejorar puntaje
              </button>

              {!isFinalLevel ? (
                <button
                  type="button"
                  onClick={() => goToLevel(levelIndex + 1)}
                  style={{
                    padding: '9px 16px',
                    background: '#2e7d32',
                    color: '#fff',
                    border: 'none',
                    borderBottom: '2px solid #1b5e20',
                    borderRadius: '10px',
                    fontWeight: 'bold',
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  Siguiente reto →
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setShowVictoryModal(false);
                      setShowWelcome(true);
                    }}
                    style={{
                      padding: '9px 14px',
                      background: '#2e7d32',
                      color: '#fff',
                      border: 'none',
                      borderBottom: '2px solid #1b5e20',
                      borderRadius: '10px',
                      fontWeight: 'bold',
                      fontSize: '13px',
                      cursor: 'pointer',
                    }}
                  >
                    Ver resumen final
                  </button>

                  <button
                    type="button"
                    onClick={handleResetProgress}
                    style={{
                      padding: '9px 14px',
                      background: '#6d4c41',
                      color: '#fff',
                      border: 'none',
                      borderBottom: '2px solid #4e342e',
                      borderRadius: '10px',
                      fontWeight: 'bold',
                      fontSize: '13px',
                      cursor: 'pointer',
                    }}
                  >
                    ↺ Jugar todo de nuevo
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {showInstructions && (
        <InstructionsModal onClose={() => setShowInstructions(false)} />
      )}

      <BlocklyWorkspace
        workspaceRef={workspaceRef}
        initialBlocks={currentLevel.initialBlocks}
        levelKey={levelIndex}
      />
    </div>
  );
}