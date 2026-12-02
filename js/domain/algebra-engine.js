"use strict";

const ASSETS_ROOT = new URL("../../assets/", import.meta.url);

function assetUrl(relPath) {
  return new URL(relPath, ASSETS_ROOT).href;
}

export const TOTAL_STORY_LEVELS = 50;

export const BIOMES = Object.freeze([
  Object.freeze({ id: "spring", name: "Pradera Primaveral", start: 1, end: 8 }),
  Object.freeze({ id: "sakura", name: "Jardín de Sakura", start: 9, end: 16 }),
  Object.freeze({ id: "autumn", name: "Cañón del Ámbar", start: 17, end: 24 }),
  Object.freeze({ id: "burrow", name: "Gruta Bioluminiscente", start: 25, end: 32 }),
  Object.freeze({ id: "winter", name: "Glaciar Invernal", start: 33, end: 40 }),
  Object.freeze({ id: "celestial", name: "Santuario Celestial", start: 41, end: 50 })
]);

export const ENDLESS_BIOME = Object.freeze({
  id: "endless_twilight",
  name: "Forja de Obsidiana"
});

export const BIOME_LABELS = Object.freeze({
  spring: "Pradera Primaveral",
  sakura: "Jardín de Sakura",
  autumn: "Cañón del Ámbar",
  burrow: "Gruta Bioluminiscente",
  winter: "Glaciar Invernal",
  celestial: "Santuario Celestial",
  endless_twilight: "Forja de Obsidiana"
});

const STORY_CURRICULUM = Object.freeze([
  [1, 1, 1, 1], [1, 1, 2, 1], [1, 1, 2, 2], [1, 1, 4, 1],
  [1, 1, 3, 2], [1, 1, 3, 3], [1, 1, 5, 1], [1, 1, 4, 3],
  [1, 1, -1, -1], [1, 1, -2, -1], [1, 1, -2, -2], [1, 1, -3, -2],
  [1, 1, -4, -2], [1, 1, -3, -3], [1, 1, -5, -2], [1, 1, -4, -3],
  [1, 1, 2, -1], [1, 1, -3, 1], [1, 1, 4, -1], [1, 1, -3, 2],
  [1, 1, 4, -2], [1, 1, -4, 2], [1, 1, 5, -2], [1, 1, -5, 3],
  [1, 1, 1, -1], [1, 1, 2, -2], [1, 1, 3, -2], [1, 1, 3, -3],
  [1, 1, -4, 3], [1, 1, 4, -3], [1, 1, 4, -4], [1, 1, -5, 4],
  [2, 1, 1, 1], [2, 1, 1, 3], [3, 1, 1, 2], [2, 1, -1, -3],
  [3, 1, -2, -1], [2, 1, 3, -2], [3, 1, -1, 2], [3, 1, 2, -2],
  [2, 2, 1, 3], [4, 1, 1, 2], [2, 2, -3, -3], [2, 2, 3, -3],
  [4, 1, -3, 2], [3, 2, 1, 3], [3, 2, -2, -3], [3, 2, -2, 3],
  [3, 3, 2, -2], [3, 2, 2, -5]
]);

const ENDLESS_FALLBACK_POOL = Object.freeze([
  [1, 1, 1, 2],
  [1, 1, -2, -2],
  [1, 1, 3, -1],
  [1, 1, 2, -2],
  [2, 1, 1, -2],
  [2, 2, 3, -1]
]);

export const TILE_TYPES = Object.freeze({
  pos_x2: Object.freeze({
    kind: "pos_x2",
    type: "XSquared",
    label: "+x²",
    w: 3,
    h: 3,
    areaSign: 1,
    top: 1,
    bottom: -1,
    left: -1,
    right: 1
  }),
  pos_x: Object.freeze({
    kind: "pos_x",
    type: "X",
    label: "+x",
    w: 3,
    h: 1,
    areaSign: 1,
    top: 1,
    bottom: -1,
    left: -1,
    right: 1
  }),
  neg_x: Object.freeze({
    kind: "neg_x",
    type: "NegativeX",
    label: "−x",
    w: 3,
    h: 1,
    areaSign: -1,
    top: -1,
    bottom: -1,
    left: 1,
    right: 1
  }),
  pos_unit: Object.freeze({
    kind: "pos_unit",
    type: "Unit",
    label: "+1",
    w: 1,
    h: 1,
    areaSign: 1,
    top: 1,
    bottom: -1,
    left: 1,
    right: -1
  }),
  neg_unit: Object.freeze({
    kind: "neg_unit",
    type: "Unit",
    label: "−1",
    w: 1,
    h: 1,
    areaSign: -1,
    top: 1,
    bottom: 1,
    left: -1,
    right: -1
  })
});

export const STORY_DIALOGUES = Object.freeze({
  1: Object.freeze([
    {
      speaker: "Kiwi",
      portrait: assetUrl("characters/kiwi/kiwi_happy.png"),
      text: "¡Bienvenido a la Pradera Primaveral! Aquí sembraremos nuestros primeros cultivos positivos."
    },
    {
      speaker: "Kiwi",
      portrait: assetUrl("characters/kiwi/kiwi_cheer.png"),
      text: "Acopla +x a +x² y gira los cuadritos ±1 con la tecla R o clic en Rotar para que su borde coincida con cada barra."
    },
    {
      speaker: "Kiwi",
      portrait: assetUrl("characters/kiwi/kiwi_thinking.png"),
      text: "El borde verde es (+) y el borde rojo/azul es (−). Entre cuadritos del mismo signo la unión es neutra."
    }
  ]),
  9: Object.freeze([
    {
      speaker: "Sr. Puffs",
      portrait: assetUrl("characters/mr-puffs/zarigueya_smug.png"),
      text: "¡Bienvenido al Jardín de Sakura! Entre los cerezos brotan surcos negativos (−x)."
    },
    {
      speaker: "Kiwi",
      portrait: assetUrl("characters/kiwi/kiwi_thinking.png"),
      text: "Frente a cada −x, gira +1 para usar su borde negativo (−), ya que (−)(−) = +."
    }
  ]),
  17: Object.freeze([
    {
      speaker: "Sr. Puffs",
      portrait: assetUrl("characters/mr-puffs/zarigueya_smug.png"),
      text: "Has llegado al Cañón del Ámbar. Aquí las unidades son negativas (−1) y faltarán barras para cerrar el rectángulo."
    },
    {
      speaker: "Sr. Puffs",
      portrait: assetUrl("characters/mr-puffs/zarigueya_pleased.png"),
      text: "Usa mi Puesto de Trueque a la derecha: pide un Par Nulo (+x y −x) para sumar cero sin alterar la ecuación."
    }
  ]),
  25: Object.freeze([
    {
      speaker: "Kiwi",
      portrait: assetUrl("characters/kiwi/kiwi_thinking.png"),
      text: "¡Qué mística es la Gruta Bioluminiscente! En expresiones como x² − 1 o x² − 9, el término x se cancela por completo."
    },
    {
      speaker: "Sr. Puffs",
      portrait: assetUrl("characters/mr-puffs/zarigueya_smug.png"),
      text: "Equilibra los pares (+x y −x) desde el Puesto de Trueque para completar el cuadrado perfecto."
    }
  ]),
  33: Object.freeze([
    {
      speaker: "Kiwi",
      portrait: assetUrl("characters/kiwi/kiwi_cheer.png"),
      text: "¡Abrígate en el Glaciar Invernal! Ahora trabajaremos con múltiples bloques +x² (2x² y 3x²)."
    },
    {
      speaker: "Sr. Puffs",
      portrait: assetUrl("characters/mr-puffs/zarigueya_pleased.png"),
      text: "Agrupa primero todas las baldosas +x² formando un rectángulo compacto y rodéalo con barras x."
    }
  ]),
  41: Object.freeze([
    {
      speaker: "Kiwi",
      portrait: assetUrl("characters/kiwi/kiwi_cheer.png"),
      text: "¡Alcanzamos las nubes del Santuario Celestial! Diez pruebas maestras nos esperan en lo alto."
    },
    {
      speaker: "Sr. Puffs",
      portrait: assetUrl("characters/mr-puffs/zarigueya_smug.png"),
      text: "Aquí 4x² no siempre es 2×2: a veces exige alinearse en fila 4×1, junto a los retos 6x² y 9x²."
    }
  ])
});

export function getBiomeForLevel(levelNumber) {
  const safe = Math.max(1, Math.min(TOTAL_STORY_LEVELS, Math.trunc(levelNumber) || 1));
  return BIOMES.find((b) => safe >= b.start && safe <= b.end) || BIOMES[0];
}

export function getBiomeById(biomeId) {
  if (biomeId === ENDLESS_BIOME.id) {
    return ENDLESS_BIOME;
  }
  return BIOMES.find((b) => b.id === biomeId) || BIOMES[0];
}

function computeNullPairsNeeded(alpha, beta, factorA, factorB) {
  if (Math.sign(factorA) === Math.sign(factorB)) {
    return 0;
  }
  return Math.min(alpha * Math.abs(factorB), beta * Math.abs(factorA));
}

export function needsMasterGrid(alpha, beta, factorA, factorB) {
  const xSqCount = alpha * beta;
  const xCount = Math.abs(alpha * factorB + beta * factorA);
  const unitCount = Math.abs(factorA * factorB);
  const nullPairs = computeNullPairsNeeded(alpha, beta, factorA, factorB);
  const rectW = 3 * alpha + Math.abs(factorA);
  const rectH = 3 * beta + Math.abs(factorB);

  const xSqCols50 = Math.trunc((Math.max(1, xSqCount) + 2) / 3);
  const xCols50 = xCount > 0 ? Math.trunc((xCount + 7) / 8) : 0;
  const xSpan50 = xCount > 0 ? 1 + (xCols50 - 1) * 4 + 3 : 0;
  const unitSpan50 = unitCount > 0 ? Math.min(5, unitCount) : 0;
  const clusterCols50 = xSqCols50 * 3 + xSpan50 + (unitCount > 0 ? 1 : 0) + unitSpan50;

  return (
    xSqCount > 4 ||
    Math.max(alpha, beta) >= 4 ||
    Math.max(rectW, rectH) > 9 ||
    xCount > 8 ||
    (rectW >= 9 && rectH >= 9 && nullPairs >= 4) ||
    clusterCols50 > 15
  );
}

export function fitsBoardSafely(alpha, beta, factorA, factorB) {
  if (alpha < 1 || beta < 1 || factorA === 0 || factorB === 0) {
    return false;
  }

  const nullPairs = computeNullPairsNeeded(alpha, beta, factorA, factorB);
  if (nullPairs > 3) {
    return false;
  }

  const xSqCount = alpha * beta;
  const xCount = Math.abs(alpha * factorB + beta * factorA);
  const unitCount = Math.abs(factorA * factorB);
  if (xSqCount > 9 || xCount > 15 || unitCount > 20) {
    return false;
  }

  const rectW = 3 * alpha + Math.abs(factorA);
  const rectH = 3 * beta + Math.abs(factorB);
  const master = needsMasterGrid(alpha, beta, factorA, factorB);
  const cols = master ? 20 : 16;
  const rows = master ? 11 : 9;

  if (rectW > cols || rectH > rows) {
    return false;
  }
  if (Math.max(alpha, beta) < 4 && Math.max(rectW, rectH) > rows) {
    return false;
  }

  return true;
}

export function createLevelModel(levelNumber, alpha, beta, factorA, factorB) {
  const safeAlpha = Math.max(1, Math.abs(Math.trunc(alpha)));
  const safeBeta = Math.max(1, Math.abs(Math.trunc(beta)));
  const safeA = Math.trunc(factorA);
  const safeB = Math.trunc(factorB);
  const master = needsMasterGrid(safeAlpha, safeBeta, safeA, safeB);

  return Object.freeze({
    levelNumber: Math.max(1, Math.trunc(levelNumber)),
    alpha: safeAlpha,
    beta: safeBeta,
    factorA: safeA,
    factorB: safeB,
    expectedXSquared: safeAlpha * safeBeta,
    expectedX: safeAlpha * safeB + safeBeta * safeA,
    expectedUnits: safeA * safeB,
    needsMasterGrid: master,
    cols: master ? 20 : 16,
    rows: master ? 11 : 9
  });
}

export function generateStoryLevel(levelNumber) {
  const clamped = Math.max(1, Math.min(TOTAL_STORY_LEVELS, Math.trunc(levelNumber) || 1));
  const [alpha, beta, a, b] = STORY_CURRICULUM[clamped - 1];
  return createLevelModel(clamped, alpha, beta, a, b);
}

function nextRange(minInclusive, maxInclusive) {
  return Math.floor(Math.random() * (maxInclusive - minInclusive + 1)) + minInclusive;
}

function randomSign() {
  return nextRange(0, 1) === 0 ? 1 : -1;
}

function rollEndlessTuple(level) {
  if (level <= 2) {
    const a = nextRange(1, 3);
    const b = nextRange(1, Math.max(1, Math.min(3, 4 - a)));
    return [1, 1, a, b];
  }
  if (level <= 4) {
    const sign = randomSign();
    return [1, 1, nextRange(1, 3) * sign, nextRange(1, 3) * sign];
  }
  if (level <= 7) {
    if (nextRange(1, 100) <= 35) {
      const sign = randomSign();
      const a = nextRange(2, 4);
      const b = nextRange(2, Math.min(4, Math.trunc(12 / a)));
      return [1, 1, a * sign, b * sign];
    }
    let pos = nextRange(1, 3);
    let neg = -nextRange(1, 3);
    if (Math.min(pos, -neg) > 2) {
      if (nextRange(0, 1) === 0) {
        pos = 2;
      } else {
        neg = -2;
      }
    }
    return nextRange(0, 1) === 0 ? [1, 1, pos, neg] : [1, 1, neg, pos];
  }
  if (level <= 10) {
    const roll = nextRange(1, 100);
    if (roll <= 35) {
      const sq = nextRange(2, 3);
      return nextRange(0, 1) === 0 ? [1, 1, sq, -sq] : [1, 1, -sq, sq];
    }
    if (roll <= 70) {
      const big = nextRange(2, 4);
      const smallNeg = -nextRange(2, Math.min(3, Math.trunc(12 / big)));
      return nextRange(0, 1) === 0 ? [1, 1, big, smallNeg] : [1, 1, smallNeg, big];
    }
    const sign = randomSign();
    const a = nextRange(1, 2) * sign;
    const b = nextRange(1, 2) * sign;
    return nextRange(0, 1) === 0 ? [2, 1, a, b] : [1, 2, a, b];
  }
  if (level <= 14) {
    const roll = nextRange(1, 100);
    if (roll <= 25) {
      const b = -nextRange(3, 4);
      return nextRange(0, 1) === 0 ? [1, 1, 3, b] : [1, 1, b, 3];
    }
    if (roll <= 75) {
      const a = nextRange(1, 2);
      const b = nextRange(1, 3);
      if (nextRange(1, 100) <= 65) {
        return nextRange(0, 1) === 0 ? [2, 1, -a, b] : [2, 1, a, -b];
      }
      const sign = randomSign();
      return [2, 1, a * sign, b * sign];
    }
    const s3 = randomSign();
    return [3, 1, nextRange(1, 2) * s3, nextRange(1, 2) * s3];
  }

  const roll = nextRange(1, 100);
  if (roll <= 25) {
    return [2, 1, nextRange(1, 3) * randomSign(), nextRange(1, 3) * randomSign()];
  }
  if (roll <= 48) {
    const a = nextRange(1, 2);
    const b = nextRange(1, 2);
    if (nextRange(1, 100) <= 60) {
      return nextRange(0, 1) === 0 ? [3, 1, -a, b] : [3, 1, a, -b];
    }
    const sign = randomSign();
    return [3, 1, a * sign, b * sign];
  }
  if (roll <= 68) {
    if (nextRange(1, 100) <= 65) {
      const pos = nextRange(1, 3);
      return nextRange(0, 1) === 0 ? [2, 2, pos, -1] : [2, 2, -1, pos];
    }
    const sign = randomSign();
    return [2, 2, nextRange(1, 3) * sign, nextRange(1, 2) * sign];
  }
  const alpha = roll <= 84 ? 4 : 3;
  const beta = roll <= 84 ? 1 : 2;
  const a = nextRange(1, roll <= 84 ? 3 : 2);
  const b = nextRange(1, roll <= 84 ? 2 : 3);
  if (nextRange(1, 100) <= 55) {
    return nextRange(0, 1) === 0 ? [alpha, beta, -a, b] : [alpha, beta, a, -b];
  }
  const sign = randomSign();
  return [alpha, beta, a * sign, b * sign];
}

function matchesPrevious(candidate, prev) {
  return Boolean(
    prev &&
      candidate.expectedXSquared === prev.expectedXSquared &&
      candidate.expectedX === prev.expectedX &&
      candidate.expectedUnits === prev.expectedUnits
  );
}

export function generateEndlessLevel(levelNumber, previousLevel = null) {
  const safeLevel = Math.max(1, Math.trunc(levelNumber) || 1);
  for (let attempt = 0; attempt < 48; attempt++) {
    const [alpha, beta, a, b] = rollEndlessTuple(safeLevel);
    if (!fitsBoardSafely(alpha, beta, a, b)) {
      continue;
    }
    const candidate = createLevelModel(safeLevel, alpha, beta, a, b);
    if (!matchesPrevious(candidate, previousLevel)) {
      return candidate;
    }
  }

  let tierIdx = 5;
  if (safeLevel <= 2) tierIdx = 0;
  else if (safeLevel <= 4) tierIdx = 1;
  else if (safeLevel <= 7) tierIdx = 2;
  else if (safeLevel <= 10) tierIdx = 3;
  else if (safeLevel <= 14) tierIdx = 4;

  for (let offset = 0; offset < ENDLESS_FALLBACK_POOL.length; offset++) {
    const [alpha, beta, a, b] = ENDLESS_FALLBACK_POOL[(tierIdx + offset) % ENDLESS_FALLBACK_POOL.length];
    const fallback = createLevelModel(safeLevel, alpha, beta, a, b);
    if (!matchesPrevious(fallback, previousLevel)) {
      return fallback;
    }
  }

  const [fa, fb, fA, fB] = ENDLESS_FALLBACK_POOL[tierIdx];
  return createLevelModel(safeLevel, fa, fb, fA, fB);
}

export function formatFactor(coeff, constant) {
  const xPart = coeff <= 1 ? "x" : `${coeff}x`;
  if (constant === 0) {
    return xPart;
  }
  return constant > 0 ? `${xPart} + ${constant}` : `${xPart} − ${Math.abs(constant)}`;
}

export function formatExpanded(level) {
  if (!level) {
    return "x² + 2x + 1";
  }

  let expr = level.expectedXSquared === 1
    ? "x²"
    : level.expectedXSquared === -1
      ? "−x²"
      : `${level.expectedXSquared}x²`;

  if (level.expectedX > 1) {
    expr += ` + ${level.expectedX}x`;
  } else if (level.expectedX === 1) {
    expr += " + x";
  } else if (level.expectedX === -1) {
    expr += " − x";
  } else if (level.expectedX < -1) {
    expr += ` − ${Math.abs(level.expectedX)}x`;
  }

  if (level.expectedUnits > 0) {
    expr += ` + ${level.expectedUnits}`;
  } else if (level.expectedUnits < 0) {
    expr += ` − ${Math.abs(level.expectedUnits)}`;
  }

  return expr;
}

export function formatFactored(level) {
  if (!level) {
    return "(x + 1)(x + 1)";
  }
  return `(${formatFactor(level.alpha, level.factorA)})(${formatFactor(level.beta, level.factorB)})`;
}

let nextTileSeq = 1;

export function createTile(kind, col, row, isLoaned = false) {
  const spec = TILE_TYPES[kind];
  if (!spec) {
    throw new Error(`Tipo de ficha desconocido: ${kind}`);
  }
  return {
    id: `tile_${nextTileSeq++}`,
    kind: spec.kind,
    type: spec.type,
    label: spec.label,
    col,
    row,
    w: spec.w,
    h: spec.h,
    areaSign: spec.areaSign,
    top: spec.top,
    bottom: spec.bottom,
    left: spec.left,
    right: spec.right,
    isLoaned: Boolean(isLoaned)
  };
}

export function rotateTileClockwise(tile) {
  return {
    ...tile,
    w: tile.h,
    h: tile.w,
    top: tile.left,
    right: tile.top,
    bottom: tile.right,
    left: tile.bottom
  };
}

export function createInitialTray(level) {
  return {
    pos_x2: Math.max(0, level.expectedXSquared),
    pos_x: level.expectedX > 0 ? level.expectedX : 0,
    neg_x: level.expectedX < 0 ? Math.abs(level.expectedX) : 0,
    pos_unit: level.expectedUnits > 0 ? level.expectedUnits : 0,
    neg_unit: level.expectedUnits < 0 ? Math.abs(level.expectedUnits) : 0
  };
}

export function getTileImagePath(biomeId, tileKind, w = 3, h = 1) {
  const safeBiome = Object.hasOwn(BIOME_LABELS, biomeId) ? biomeId : "spring";
  const prefix = `tiles/${safeBiome}`;

  switch (tileKind) {
    case "pos_x2":
      return assetUrl(`${prefix}/tile_pos_x2.png`);
    case "neg_x2":
      return assetUrl(`${prefix}/tile_neg_x2.png`);
    case "pos_x":
      return assetUrl(w >= h ? `${prefix}/tile_pos_x_h.png` : `${prefix}/tile_pos_x_v.png`);
    case "neg_x":
      return assetUrl(w >= h ? `${prefix}/tile_neg_x_h.png` : `${prefix}/tile_neg_x_v.png`);
    case "pos_unit":
      return assetUrl(`${prefix}/tile_pos_unit.png`);
    case "neg_unit":
      return assetUrl(`${prefix}/tile_neg_unit.png`);
    default:
      return assetUrl(`${prefix}/tile_pos_unit.png`);
  }
}

export function getLevelConcept(level) {
  if (level.expectedXSquared > 1) {
    return `Polinomio no mónico (${level.expectedXSquared}x²): agrupa los bloques x² en un rectángulo compacto.`;
  }
  if (level.expectedX === 0 && level.expectedUnits < 0) {
    return "Diferencia de cuadrados: necesitarás pares nulos (+x y −x) del Puesto de Trueque.";
  }
  if (level.expectedUnits < 0) {
    return "Signos mixtos: el término constante es negativo; usa pares nulos si faltan barras x.";
  }
  if (level.expectedX < 0 && level.expectedUnits > 0) {
    return "Factores negativos: (−)(−) = +. Gira los cuadritos +1 para que su borde negativo toque −x.";
  }
  return "Trinomio mónico positivo: coloca x² en una esquina y rodea sus lados con barras +x y unidades +1.";
}

export function getLevelHint(level) {
  const nullPairs = computeNullPairsNeeded(level.alpha, level.beta, level.factorA, level.factorB);
  const blockMsg = level.expectedXSquared > 1
    ? `Forma primero un bloque sólido de ${level.alpha}×${level.beta} con tus fichas +x². `
    : "Coloca el bloque +x² en una esquina del tablero. ";

  const barMsg = nullPairs > 0
    ? `Usa ${nullPairs} par(es) nulo(s) del Puesto de Trueque para balancear las barras +x y −x. `
    : "Alinea las barras x junto a los lados del bloque +x². ";

  return `${blockMsg}${barMsg}Busca dimensiones finales de (${formatFactor(level.alpha, level.factorA)}) × (${formatFactor(level.beta, level.factorB)}).`;
}
