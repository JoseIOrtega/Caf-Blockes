export const LEVELS = [
  // --- 1. SECUENCIACIÓN ---
  {
    id: 1,
    title: '1.1 Secuenciación',
    skill: 'Secuenciación',
    description:
      'Lleva al recolector hasta la cereza madura y usa "Recolectar cereza madura".',
    gridSize: 5,
    startPos: { x: 0, y: 3, dir: 'E' },
    targets: [{ x: 3, y: 1 }],
    obstacles: [],
    hintPath: [
      { x: 0, y: 3 },
      { x: 3, y: 3 },
      { x: 3, y: 1 },
    ],
    optimalBlocks: 7,
  },
  {
    id: 2,
    title: '1.2 Secuenciación',
    skill: 'Secuenciación',
    description:
      'Recolecta las 2 cerezas en orden siguiendo el camino sin salirte del lindero.',
    gridSize: 5,
    startPos: { x: 0, y: 4, dir: 'N' },
    targets: [
      { x: 0, y: 1 },
      { x: 3, y: 1 },
    ],
    obstacles: [],
    orderedTargets: true,
    hintPath: [
      { x: 0, y: 4 },
      { x: 0, y: 1 },
      { x: 3, y: 1 },
    ],
    optimalBlocks: 9,
  },

  // --- 2. DESCOMPOSICIÓN ---
  {
    id: 3,
    title: '2.1 Descomposición',
    skill: 'Descomposición',
    description:
      'Divide el trabajo en dos partes: primero cosecha la zona superior y luego baja a la inferior.',
    gridSize: 5,
    startPos: { x: 0, y: 1, dir: 'E' },
    targets: [
      { x: 2, y: 1 },
      { x: 2, y: 3 },
    ],
    obstacles: [{ x: 1, y: 1 }],
    orderedTargets: true,
    optimalBlocks: 9,
  },
  {
    id: 4,
    title: '2.2 Descomposición',
    skill: 'Descomposición',
    description:
      'Resuelve lote por lote: cosecha en la fila 0, luego en la fila 2 y termina en la fila 4.',
    gridSize: 5,
    startPos: { x: 0, y: 0, dir: 'E' },
    targets: [
      { x: 2, y: 0 },
      { x: 2, y: 2 },
      { x: 2, y: 4 },
    ],
    obstacles: [],
    orderedTargets: true,
    optimalBlocks: 12,
  },

  // --- 3. RECONOCIMIENTO DE PATRONES ---
  {
    id: 5,
    title: '3.1 Patrones',
    skill: 'Reconocimiento de patrones',
    description:
      'Recolecta las 3 cerezas siguiendo el patrón repetitivo. ¡Usa el bloque "Repetir"!',
    gridSize: 5,
    startPos: { x: 0, y: 2, dir: 'E' },
    targets: [
      { x: 1, y: 2 },
      { x: 2, y: 2 },
      { x: 3, y: 2 },
    ],
    obstacles: [],
    requiredBlock: 'repetir_veces',
    optimalBlocks: 3,
  },
  {
    id: 6,
    title: '3.2 Patrones',
    skill: 'Reconocimiento de patrones',
    description:
      'Las cerezas están separadas por una casilla. Encuentra el patrón y usa "Repetir".',
    gridSize: 5,
    startPos: { x: 0, y: 2, dir: 'E' },
    targets: [
      { x: 1, y: 2 },
      { x: 3, y: 2 },
    ],
    obstacles: [],
    requiredBlock: 'repetir_veces',
    optimalBlocks: 4,
  },

  // --- 4. DEPURACIÓN DE ERRORES ---
  {
    id: 7,
    title: '4.1 Depuración',
    skill: 'Depuración de errores',
    description:
      'Corrige el giro y agrega "Recolectar cereza madura" donde corresponde.',
    gridSize: 5,
    startPos: { x: 0, y: 2, dir: 'E' },
    targets: [{ x: 2, y: 1 }],
    obstacles: [],
    initialBlocks: [
      'avanzar_cafetal',
      'avanzar_cafetal',
      'girar_izquierda',
      'avanzar_cafetal',
    ],
    optimalBlocks: 5,
  },
  {
    id: 8,
    title: '4.2 Depuración',
    skill: 'Depuración de errores',
    description:
      'El recorrido llega a las cerezas, pero falta recolectar una de ellas. ¡Revísalo y corrígelo!',
    gridSize: 5,
    startPos: { x: 0, y: 1, dir: 'E' },
    targets: [
      { x: 1, y: 1 },
      { x: 2, y: 1 },
    ],
    obstacles: [],
    initialBlocks: [
      'avanzar_cafetal',
      'recolectar_cereza',
      'avanzar_cafetal',
    ],
    optimalBlocks: 4,
  },

  // --- 5. RESOLUCIÓN DE PROBLEMAS ---
  {
    id: 9,
    title: '5.1 Resolución',
    skill: 'Resolución de problemas',
    description:
      'Rodéa las zonas encharcadas (💧) para cosechar las 2 cerezas maduras.',
    gridSize: 5,
    startPos: { x: 0, y: 2, dir: 'E' },
    targets: [
      { x: 2, y: 2 },
      { x: 4, y: 2 },
    ],
    obstacles: [
      { x: 1, y: 2 },
      { x: 3, y: 2 },
    ],
    optimalBlocks: 8,
  },
  {
    id: 10,
    title: '5.2 Resolución',
    skill: 'Resolución de problemas',
    description:
      'Planifica un camino seguro entre charcos (💧) para recoger ambas cerezas.',
    gridSize: 5,
    startPos: { x: 0, y: 3, dir: 'E' },
    targets: [
      { x: 2, y: 3 },
      { x: 4, y: 1 },
    ],
    obstacles: [
      { x: 1, y: 3 },
      { x: 2, y: 2 },
      { x: 3, y: 2 },
      { x: 3, y: 1 },
    ],
    optimalBlocks: 11,
  },

  // --- 1.3 SECUENCIACIÓN (AVANZADO) ---
  {
    id: 11,
    title: '1.3 Secuenciación',
    skill: 'Secuenciación',
    description:
      'Planifica el orden exacto para cosechar 3 cerezas en distintas filas y columnas.',
    gridSize: 5,
    startPos: { x: 0, y: 4, dir: 'N' },
    targets: [
      { x: 0, y: 1 },
      { x: 2, y: 1 },
      { x: 4, y: 3 },
    ],
    obstacles: [],
    orderedTargets: true,
    hintPath: [
      { x: 0, y: 4 },
      { x: 0, y: 1 },
      { x: 2, y: 1 },
      { x: 4, y: 3 },
    ],
    optimalBlocks: 13,
  },

  // --- 2.3 DESCOMPOSICIÓN (AVANZADO) ---
  {
    id: 12,
    title: '2.3 Descomposición',
    skill: 'Descomposición',
    description:
      'Resuelve en 3 partes claras: primero la esquina superior, luego el centro y al final la inferior.',
    gridSize: 5,
    startPos: { x: 0, y: 0, dir: 'E' },
    targets: [
      { x: 3, y: 0 },
      { x: 2, y: 2 },
      { x: 4, y: 4 },
    ],
    obstacles: [{ x: 1, y: 0 }],
    orderedTargets: true,
    optimalBlocks: 14,
  },

  // --- 3.3 RECONOCIMIENTO DE PATRONES (AVANZADO) ---
  {
    id: 13,
    title: '3.3 Patrones',
    skill: 'Reconocimiento de patrones',
    description:
      'Observa cómo se repite el avance y el giro para recolectar las 3 cerezas usando "Repetir".',
    gridSize: 5,
    startPos: { x: 0, y: 3, dir: 'E' },
    targets: [
      { x: 1, y: 2 },
      { x: 2, y: 1 },
      { x: 3, y: 0 },
    ],
    obstacles: [],
    requiredBlock: 'repetir_veces',
    optimalBlocks: 6,
  },

  // --- 4.3 DEPURACIÓN DE ERRORES (AVANZADO) ---
  {
    id: 14,
    title: '4.3 Depuración',
    skill: 'Depuración de errores',
    description:
      'Este código tiene más de un problema (giro y cosecha). ¡Revísalo con calma y déjalo listo!',
    gridSize: 5,
    startPos: { x: 0, y: 3, dir: 'E' },
    targets: [
      { x: 2, y: 3 },
      { x: 2, y: 1 },
    ],
    obstacles: [],
    initialBlocks: [
      'avanzar_cafetal',
      'avanzar_cafetal',
      'avanzar_cafetal',
      'girar_izquierda',
      'avanzar_cafetal',
      'recolectar_cereza',
    ],
    optimalBlocks: 8,
  },

  // --- 5.3 RESOLUCIÓN DE PROBLEMAS (AVANZADO) ---
  {
    id: 15,
    title: '5.3 Resolución',
    skill: 'Resolución de problemas',
    description:
      'Esquiva las zonas encharcadas (💧) y encuentra la ruta segura para recoger las 3 cerezas.',
    gridSize: 5,
    startPos: { x: 0, y: 4, dir: 'E' },
    targets: [
      { x: 2, y: 4 },
      { x: 2, y: 2 },
      { x: 4, y: 0 },
    ],
    obstacles: [
      { x: 1, y: 4 },
      { x: 1, y: 3 },
      { x: 2, y: 3 },
      { x: 3, y: 2 },
      { x: 3, y: 1 },
    ],
    optimalBlocks: 15,
  },
];