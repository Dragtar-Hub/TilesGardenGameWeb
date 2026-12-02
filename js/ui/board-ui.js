"use strict";

import {
  BIOMES,
  TILE_TYPES,
  formatExpanded,
  generateStoryLevel,
  getBiomeForLevel,
  getLevelConcept,
  getTileImagePath
} from "../domain/algebra-engine.js";
import { computeGridBounds } from "../domain/geometry-validator.js";
import { getActiveProfile } from "../state/storage.js";

function clearChildren(node) {
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

export function renderMap(storageData, selectedLevel) {
  const activeProfile = getActiveProfile(storageData);
  const completedSet = new Set(activeProfile.completedLevels);

  const summaryEl = document.getElementById("map-progress-summary");
  if (summaryEl) {
    summaryEl.textContent = `${completedSet.size} / 50 niveles completados (${activeProfile.name})`;
  }

  const tpl = document.getElementById("tpl-level-node");
  if (!(tpl instanceof HTMLTemplateElement)) {
    return;
  }

  for (const biome of BIOMES) {
    const listEl = document.querySelector(`[data-biome-list="${biome.id}"]`);
    if (!listEl) {
      continue;
    }
    clearChildren(listEl);

    const frag = document.createDocumentFragment();
    for (let lvl = biome.start; lvl <= biome.end; lvl++) {
      const clone = tpl.content.cloneNode(true);
      const btn = clone.querySelector("button");
      if (!btn) {
        continue;
      }

      const isUnlocked = lvl <= activeProfile.highestUnlocked;
      const isCompleted = completedSet.has(lvl);
      const isSelected = lvl === selectedLevel;

      btn.textContent = String(lvl);
      btn.dataset.level = String(lvl);
      btn.disabled = !isUnlocked;

      if (isCompleted) {
        btn.classList.add("level-node--completed");
      }
      if (isSelected) {
        btn.classList.add("level-node--selected");
      }
      if (!isUnlocked) {
        btn.classList.add("level-node--locked");
      }

      const statusText = isCompleted
        ? "completado"
        : isUnlocked
          ? "disponible"
          : "bloqueado";
      btn.setAttribute("aria-label", `Nivel ${lvl} (${biome.name}), ${statusText}`);
      frag.appendChild(clone);
    }
    listEl.appendChild(frag);
  }

  renderMapInspector(selectedLevel, activeProfile.highestUnlocked);
}

export function renderMapInspector(selectedLevel, highestUnlocked) {
  const level = generateStoryLevel(selectedLevel);
  const biome = getBiomeForLevel(selectedLevel);
  const titleEl = document.getElementById("inspector-level-title");
  const eqEl = document.getElementById("inspector-equation");
  const conceptEl = document.getElementById("inspector-concept");
  const playBtn = document.querySelector('[data-action="play-selected-level"]');

  if (titleEl) {
    titleEl.textContent = `Nivel ${level.levelNumber} · ${biome.name}`;
  }
  if (eqEl) {
    eqEl.textContent = formatExpanded(level);
  }
  if (conceptEl) {
    conceptEl.textContent = getLevelConcept(level);
  }
  if (playBtn instanceof HTMLButtonElement) {
    playBtn.disabled = selectedLevel > highestUnlocked;
  }
}

export function renderTray(gameState) {
  const trayEl = document.getElementById("tile-tray-list");
  const tpl = document.getElementById("tpl-tile-btn");
  if (!trayEl || !(tpl instanceof HTMLTemplateElement)) {
    return;
  }

  clearChildren(trayEl);
  const frag = document.createDocumentFragment();
  const kinds = ["pos_x2", "pos_x", "neg_x", "pos_unit", "neg_unit"];

  for (const kind of kinds) {
    const count = gameState.tray[kind] || 0;
    const spec = TILE_TYPES[kind];
    const clone = tpl.content.cloneNode(true);
    const btn = clone.querySelector("button");
    const img = clone.querySelector("img");
    const labelSpan = clone.querySelector(".tile-tray__label");
    const countSpan = clone.querySelector(".tile-tray__count");

    if (!btn || !img || !labelSpan || !countSpan) {
      continue;
    }

    btn.dataset.tileKind = kind;
    btn.disabled = count <= 0;
    btn.setAttribute("aria-pressed", String(gameState.selectedTrayKind === kind && count > 0));
    btn.setAttribute("aria-label", `Ficha ${spec.label}, disponibles: ${count}`);

    img.src = getTileImagePath(gameState.biomeId, kind, spec.w, spec.h);
    img.alt = "";
    labelSpan.textContent = spec.label;
    countSpan.textContent = `×${count}`;

    frag.appendChild(clone);
  }

  trayEl.appendChild(frag);
}

function createEdgeMarker(edgePos, sign) {
  const span = document.createElement("span");
  span.classList.add(
    "tile-edge",
    `tile-edge--${edgePos}`,
    sign > 0 ? "tile-edge--pos" : "tile-edge--neg"
  );
  span.setAttribute("aria-hidden", "true");
  return span;
}

export function renderBoard(gameState) {
  const boardEl = document.getElementById("algebra-board");
  if (!boardEl || !gameState.level) {
    return;
  }

  const { cols, rows } = gameState.level;
  boardEl.classList.toggle("board-grid--master", Boolean(gameState.level.needsMasterGrid));
  boardEl.classList.toggle("board-grid--standard", !gameState.level.needsMasterGrid);

  clearChildren(boardEl);
  const frag = document.createDocumentFragment();

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cellBtn = document.createElement("button");
      cellBtn.type = "button";
      cellBtn.classList.add("board-cell", `col-${c + 1}`, `row-${r + 1}`);
      cellBtn.dataset.action = "board-cell";
      cellBtn.dataset.col = String(c);
      cellBtn.dataset.row = String(r);
      cellBtn.setAttribute("aria-label", `Celda fila ${r + 1}, columna ${c + 1}`);
      frag.appendChild(cellBtn);
    }
  }

  for (const tile of gameState.placedTiles) {
    const tileBtn = document.createElement("button");
    tileBtn.type = "button";
    tileBtn.classList.add(
      "board-tile",
      `col-${tile.col + 1}`,
      `row-${tile.row + 1}`,
      `span-w-${tile.w}`,
      `span-h-${tile.h}`
    );

    if (tile.id === gameState.selectedPlacedId) {
      tileBtn.classList.add("board-tile--selected");
    }
    if (tile.isLoaned) {
      tileBtn.classList.add("board-tile--loaned");
    }

    tileBtn.dataset.action = "select-placed-tile";
    tileBtn.dataset.tileId = tile.id;
    tileBtn.setAttribute("aria-pressed", String(tile.id === gameState.selectedPlacedId));
    tileBtn.setAttribute(
      "aria-label",
      `Ficha ${tile.label} en fila ${tile.row + 1}, columna ${tile.col + 1}${tile.isLoaned ? " (préstamo)" : ""}`
    );

    const img = document.createElement("img");
    img.className = "board-tile__img";
    img.src = getTileImagePath(gameState.biomeId, tile.kind, tile.w, tile.h);
    img.alt = "";
    tileBtn.appendChild(img);

    const textSpan = document.createElement("span");
    textSpan.className = "board-tile__label";
    textSpan.textContent = tile.label;
    tileBtn.appendChild(textSpan);

    if (tile.type === "Unit") {
      tileBtn.appendChild(createEdgeMarker("top", tile.top));
      tileBtn.appendChild(createEdgeMarker("right", tile.right));
      tileBtn.appendChild(createEdgeMarker("bottom", tile.bottom));
      tileBtn.appendChild(createEdgeMarker("left", tile.left));
    }

    frag.appendChild(tileBtn);
  }

  boardEl.appendChild(frag);
  updateBoardReadouts(gameState);
}

function updateBoardReadouts(gameState) {
  const topReadout = document.getElementById("factor-top-readout");
  const leftReadout = document.getElementById("factor-left-readout");
  const removeBtn = document.getElementById("btn-remove-tile");

  const bounds = computeGridBounds(gameState.placedTiles);
  if (topReadout && leftReadout) {
    if (!bounds) {
      topReadout.textContent = "Base: —";
      leftReadout.textContent = "Altura: —";
    } else {
      const width = bounds.maxX - bounds.minX;
      const height = bounds.maxY - bounds.minY;
      topReadout.textContent = `Ancho del rectángulo: ${width} u`;
      leftReadout.textContent = `Alto del rectángulo: ${height} u`;
    }
  }

  if (removeBtn instanceof HTMLButtonElement) {
    removeBtn.disabled = !gameState.selectedPlacedId;
  }
}

export function setFeedbackBanner(message, variant = "neutral") {
  const banner = document.getElementById("feedback-banner");
  if (!banner) {
    return;
  }
  banner.classList.remove(
    "feedback-banner--neutral",
    "feedback-banner--success",
    "feedback-banner--error",
    "feedback-banner--loan"
  );
  banner.classList.add(`feedback-banner--${variant}`);
  banner.textContent = message;
}

export function renderProfilesAndLeaderboard(storageData) {
  const active = getActiveProfile(storageData);
  const headerName = document.getElementById("header-profile-name");
  const activeName = document.getElementById("active-profile-name");
  const activeStats = document.getElementById("active-profile-stats");

  if (headerName) {
    headerName.textContent = active.name;
  }
  if (activeName) {
    activeName.textContent = active.name;
  }
  if (activeStats) {
    activeStats.textContent = `Nivel desbloqueado: ${active.highestUnlocked}/50 · Completados: ${active.completedLevels.length} · Mejor racha: ${active.bestEndlessStreak}`;
  }

  const listEl = document.getElementById("profiles-list");
  const profTpl = document.getElementById("tpl-profile-item");
  if (listEl && profTpl instanceof HTMLTemplateElement) {
    clearChildren(listEl);
    const frag = document.createDocumentFragment();
    for (const profile of storageData.profiles) {
      const clone = profTpl.content.cloneNode(true);
      const item = clone.querySelector("li");
      const selectBtn = clone.querySelector(".profile-select-btn");
      const deleteBtn = clone.querySelector(".profile-delete-btn");
      if (!item || !selectBtn || !deleteBtn) {
        continue;
      }

      const isActive = profile.id === active.id;
      if (isActive) {
        item.classList.add("profiles-list__item--active");
      }
      selectBtn.textContent = isActive
        ? `${profile.name} (Activo)`
        : `${profile.name} (Nv.${profile.highestUnlocked})`;
      selectBtn.dataset.profileId = profile.id;
      selectBtn.setAttribute("aria-pressed", String(isActive));

      if (profile.id === "guest") {
        deleteBtn.hidden = true;
      } else {
        deleteBtn.dataset.profileId = profile.id;
        deleteBtn.setAttribute("aria-label", `Eliminar perfil ${profile.name}`);
      }

      frag.appendChild(clone);
    }
    listEl.appendChild(frag);
  }

  const tbody = document.getElementById("leaderboard-tbody");
  const rowTpl = document.getElementById("tpl-leaderboard-row");
  if (tbody && rowTpl instanceof HTMLTemplateElement) {
    clearChildren(tbody);
    if (storageData.leaderboard.length === 0) {
      const emptyRow = document.createElement("tr");
      const emptyCell = document.createElement("td");
      emptyCell.colSpan = 5;
      emptyCell.textContent = "Aún no hay récords registrados en este navegador.";
      emptyRow.appendChild(emptyCell);
      tbody.appendChild(emptyRow);
      return;
    }

    const frag = document.createDocumentFragment();
    storageData.leaderboard.forEach((entry, idx) => {
      const clone = rowTpl.content.cloneNode(true);
      const rankEl = clone.querySelector(".col-rank");
      const playerEl = clone.querySelector(".col-player");
      const streakEl = clone.querySelector(".col-streak");
      const scoreEl = clone.querySelector(".col-score");
      const dateEl = clone.querySelector(".col-date");

      if (rankEl) rankEl.textContent = String(idx + 1);
      if (playerEl) playerEl.textContent = entry.playerName;
      if (streakEl) streakEl.textContent = String(entry.streak);
      if (scoreEl) scoreEl.textContent = String(entry.score);
      if (dateEl) {
        const parsedDate = new Date(entry.dateIso);
        dateEl.textContent = Number.isNaN(parsedDate.getTime())
          ? "—"
          : parsedDate.toLocaleDateString("es-MX");
      }

      frag.appendChild(clone);
    });
    tbody.appendChild(frag);
  }
}
