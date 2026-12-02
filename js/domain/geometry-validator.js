"use strict";

import { formatFactor } from "./algebra-engine.js";

export function tilesOverlap(a, b) {
  return (
    a.col < b.col + b.w &&
    a.col + a.w > b.col &&
    a.row < b.row + b.h &&
    a.row + a.h > b.row
  );
}

export function hasOverlaps(tiles) {
  for (let i = 0; i < tiles.length; i++) {
    for (let j = i + 1; j < tiles.length; j++) {
      if (tilesOverlap(tiles[i], tiles[j])) {
        return true;
      }
    }
  }
  return false;
}

export function canPlaceTile(tiles, candidate, cols, rows, ignoreId = null) {
  if (
    candidate.col < 0 ||
    candidate.row < 0 ||
    candidate.col + candidate.w > cols ||
    candidate.row + candidate.h > rows
  ) {
    return false;
  }

  for (const existing of tiles) {
    if (ignoreId && existing.id === ignoreId) {
      continue;
    }
    if (tilesOverlap(candidate, existing)) {
      return false;
    }
  }
  return true;
}

function findTouchingEdges(a, b) {
  const ovY = Math.min(a.row + a.h, b.row + b.h) - Math.max(a.row, b.row);
  const ovX = Math.min(a.col + a.w, b.col + b.w) - Math.max(a.col, b.col);

  if (ovY > 0 && a.col + a.w === b.col) {
    return ["right", "left"];
  }
  if (ovY > 0 && b.col + b.w === a.col) {
    return ["left", "right"];
  }
  if (ovX > 0 && a.row + a.h === b.row) {
    return ["bottom", "top"];
  }
  if (ovX > 0 && b.row + b.h === a.row) {
    return ["top", "bottom"];
  }
  return null;
}

function getEdgeSign(tile, edgeName) {
  if (tile.type === "Unit") {
    return tile[edgeName];
  }
  return tile.areaSign;
}

export function hasCompatibleUnitContacts(tiles) {
  for (let i = 0; i < tiles.length; i++) {
    for (let j = i + 1; j < tiles.length; j++) {
      const a = tiles[i];
      const b = tiles[j];
      if (a.type !== "Unit" && b.type !== "Unit") {
        continue;
      }
      const edges = findTouchingEdges(a, b);
      if (!edges) {
        continue;
      }
      if (a.type === "Unit" && b.type === "Unit") {
        if (a.areaSign !== b.areaSign) {
          return false;
        }
        continue;
      }
      if (getEdgeSign(a, edges[0]) !== getEdgeSign(b, edges[1])) {
        return false;
      }
    }
  }
  return true;
}

export function hasExpectedTiles(tiles, level) {
  let posX2 = 0;
  let negX2 = 0;
  let xSum = 0;
  let unitSum = 0;

  for (const t of tiles) {
    if (t.type === "XSquared") posX2 += 1;
    else if (t.type === "NegativeXSquared") negX2 += 1;
    else if (t.type === "X" || t.type === "NegativeX") xSum += t.areaSign;
    else if (t.type === "Unit") unitSum += t.areaSign;
  }

  return (
    posX2 === level.expectedXSquared &&
    negX2 === 0 &&
    xSum === level.expectedX &&
    unitSum === level.expectedUnits
  );
}

export function computeGridBounds(tiles) {
  if (!tiles || tiles.length === 0) {
    return null;
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let totalArea = 0;

  for (const t of tiles) {
    minX = Math.min(minX, t.col);
    minY = Math.min(minY, t.row);
    maxX = Math.max(maxX, t.col + t.w);
    maxY = Math.max(maxY, t.row + t.h);
    totalArea += t.w * t.h;
  }

  const boundingArea = (maxX - minX) * (maxY - minY);
  return {
    minX,
    minY,
    maxX,
    maxY,
    isSolidRectangle: totalArea === boundingArea
  };
}

function extractSquareBlock(tiles, level) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let area = 0;
  let count = 0;
  let side = 3;

  for (const t of tiles) {
    if (t.type !== "XSquared") {
      continue;
    }
    if (t.w !== t.h) {
      return null;
    }
    side = t.w;
    minX = Math.min(minX, t.col);
    minY = Math.min(minY, t.row);
    maxX = Math.max(maxX, t.col + t.w);
    maxY = Math.max(maxY, t.row + t.h);
    area += t.w * t.h;
    count += 1;
  }

  const bw = maxX - minX;
  const bh = maxY - minY;
  const valid =
    count === level.expectedXSquared &&
    count > 0 &&
    bw * bh === area &&
    bw % side === 0 &&
    bh % side === 0;

  return valid ? { minX, minY, maxX, maxY, side } : null;
}

function isHorizontalStrip(r, sq) {
  return (
    r.w === sq.side &&
    r.h === 1 &&
    r.col >= sq.minX &&
    r.col + r.w <= sq.maxX &&
    (r.col - sq.minX) % sq.side === 0 &&
    (r.row + r.h <= sq.minY || r.row >= sq.maxY)
  );
}

function isVerticalStrip(r, sq) {
  return (
    r.h === sq.side &&
    r.w === 1 &&
    r.row >= sq.minY &&
    r.row + r.h <= sq.maxY &&
    (r.row - sq.minY) % sq.side === 0 &&
    (r.col + r.w <= sq.minX || r.col >= sq.maxX)
  );
}

function inspectStrips(tiles, bounds, sq, corners) {
  const stripL = corners.atLeft ? sq.maxX : bounds.minX;
  const stripR = corners.atRight ? sq.minX : bounds.maxX;
  const stripT = corners.atTop ? sq.maxY : bounds.minY;
  const stripB = corners.atBottom ? sq.minY : bounds.maxY;

  let vSign = 1;
  let hSign = 1;
  let hasV = false;
  let hasH = false;
  let mixedSigns = false;

  for (const t of tiles) {
    if (t.type === "XSquared") {
      continue;
    }
    if (t.type === "Unit") {
      if (t.col < stripL || t.col + t.w > stripR || t.row < stripT || t.row + t.h > stripB) {
        return { invalidArrangement: true, mixedSigns: false, hasV, hasH, vSign, hSign };
      }
      continue;
    }

    const isH = isHorizontalStrip(t, sq);
    const isV = isVerticalStrip(t, sq);
    if (!isH && !isV) {
      return { invalidArrangement: true, mixedSigns: false, hasV, hasH, vSign, hSign };
    }

    if (isV) {
      if (!hasV) {
        vSign = t.areaSign;
        hasV = true;
      } else if (vSign !== t.areaSign) {
        mixedSigns = true;
      }
    } else if (!hasH) {
      hSign = t.areaSign;
      hasH = true;
    } else if (hSign !== t.areaSign) {
      mixedSigns = true;
    }
  }

  return { invalidArrangement: false, mixedSigns, hasV, hasH, vSign, hSign };
}

function fail(reason, message) {
  return {
    isValid: false,
    reason,
    message,
    horizontalFactor: "",
    verticalFactor: "",
    bounds: null
  };
}

export function validateBoard(tiles, level) {
  if (!tiles || tiles.length === 0) {
    return fail("EmptyBoard", "El tablero está vacío. Coloca las fichas de la bandeja para comenzar.");
  }
  if (hasOverlaps(tiles)) {
    return fail("OverlappingTiles", "Hay fichas encimadas. Sepáralas antes de comprobar.");
  }
  if (!hasCompatibleUnitContacts(tiles)) {
    return fail(
      "IncompatibleEdges",
      "Un borde de ±1 no coincide con la barra x o unidad adyacente. Gira la ficha con R o Rotar."
    );
  }
  if (!hasExpectedTiles(tiles, level)) {
    return fail(
      "UnexpectedTileCounts",
      "La suma algebraica de fichas en el tablero no coincide con la ecuación objetivo."
    );
  }

  const bounds = computeGridBounds(tiles);
  if (!bounds || !bounds.isSolidRectangle) {
    return fail(
      "IncompleteRectangle",
      "Las fichas aún no forman un rectángulo sólido sin huecos."
    );
  }

  const sq = extractSquareBlock(tiles, level);
  if (!sq) {
    return fail(
      "NonCompactXSquaredBlock",
      "Agrupa todas las fichas +x² formando un bloque rectangular compacto."
    );
  }

  const corners = {
    atLeft: sq.minX === bounds.minX,
    atRight: sq.maxX === bounds.maxX,
    atTop: sq.minY === bounds.minY,
    atBottom: sq.maxY === bounds.maxY
  };

  if (!(corners.atLeft || corners.atRight) || !(corners.atTop || corners.atBottom)) {
    return fail(
      "XSquaredNotInCorner",
      "El bloque +x² debe quedar anclado en una esquina del rectángulo."
    );
  }

  const strips = inspectStrips(tiles, bounds, sq, corners);
  if (strips.invalidArrangement) {
    return fail(
      "InvalidAlgebraicArrangement",
      "Alinea las barras x junto a los lados de +x² y coloca las unidades ±1 en la esquina opuesta."
    );
  }
  if (strips.mixedSigns) {
    return fail(
      "MixedXStripSigns",
      "Todas las barras x en un mismo eje deben tener el mismo signo (+x o −x)."
    );
  }

  const alpha = (sq.maxX - sq.minX) / sq.side;
  const beta = (sq.maxY - sq.minY) / sq.side;
  const hConst = bounds.maxX - bounds.minX - (sq.maxX - sq.minX);
  const vConst = bounds.maxY - bounds.minY - (sq.maxY - sq.minY);

  if (hConst < 0 || vConst < 0 || (hConst > 0 && !strips.hasV) || (vConst > 0 && !strips.hasH)) {
    return fail("InvalidAlgebraicArrangement", "Completa los lados del rectángulo correctamente.");
  }

  const hSigned = hConst * (strips.hasV ? strips.vSign : 1);
  const vSigned = vConst * (strips.hasH ? strips.hSign : 1);

  if (
    alpha * beta !== level.expectedXSquared ||
    alpha * vSigned + beta * hSigned !== level.expectedX ||
    hSigned * vSigned !== level.expectedUnits
  ) {
    return fail(
      "InvalidAlgebraicArrangement",
      "El rectángulo no coincide con los factores del polinomio objetivo."
    );
  }

  const horizontalFactor = formatFactor(alpha, hSigned);
  const verticalFactor = formatFactor(beta, vSigned);

  return {
    isValid: true,
    reason: "None",
    message: `¡Cosecha perfecta! (${horizontalFactor})(${verticalFactor})`,
    horizontalFactor,
    verticalFactor,
    bounds
  };
}
