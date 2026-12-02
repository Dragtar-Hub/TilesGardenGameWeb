"use strict";

import {
  BIOME_LABELS,
  ENDLESS_BIOME,
  STORY_DIALOGUES,
  TOTAL_STORY_LEVELS,
  createInitialTray,
  createTile,
  formatExpanded,
  generateEndlessLevel,
  generateStoryLevel,
  getBiomeForLevel,
  getLevelHint,
  rotateTileClockwise
} from "./domain/algebra-engine.js";
import { canPlaceTile, validateBoard } from "./domain/geometry-validator.js";
import {
  clearLeaderboard,
  createProfile,
  deleteProfile,
  getActiveProfile,
  loadStorage,
  recordEndlessResult,
  recordStoryCompletion,
  selectProfile
} from "./state/storage.js";
import { createAudioManager } from "./audio/audio-manager.js";
import {
  renderBoard,
  renderMap,
  renderMapInspector,
  renderProfilesAndLeaderboard,
  renderTray,
  setFeedbackBanner
} from "./ui/board-ui.js";

const VIEW_IDS = Object.freeze({
  menu: "view-menu",
  map: "view-map",
  play: "view-play",
  leaderboard: "view-leaderboard"
});

const audio = createAudioManager();

const appState = {
  storage: loadStorage(),
  activeView: "menu",
  mode: "story",
  biomeId: "spring",
  selectedMapLevel: 1,
  level: null,
  placedTiles: [],
  tray: { pos_x2: 0, pos_x: 0, neg_x: 0, pos_unit: 0, neg_unit: 0 },
  selectedTrayKind: "pos_x2",
  selectedPlacedId: null,
  nullPairsLoaned: 0,
  levelSolved: false,
  endlessStreak: 0,
  endlessScore: 0,
  endlessRunId: null,
  dialogueQueue: [],
  dialogueIndex: 0,
  seenDialogueLevels: new Set(),
  resetLeaderboardArmed: false
};

function setBiomeTheme(biomeId) {
  const safeBiome = Object.hasOwn(BIOME_LABELS, biomeId) ? biomeId : "spring";
  appState.biomeId = safeBiome;
  document.documentElement.dataset.biome = safeBiome;

  const menuBiomeName = document.getElementById("menu-biome-name");
  if (menuBiomeName) {
    menuBiomeName.textContent = BIOME_LABELS[safeBiome];
  }

  document.querySelectorAll(".biome-pill").forEach((pill) => {
    pill.setAttribute("aria-pressed", String(pill.dataset.biome === safeBiome));
  });
}

function navigateToView(viewKey) {
  const targetId = VIEW_IDS[viewKey];
  if (!targetId) {
    return;
  }

  appState.activeView = viewKey;
  Object.values(VIEW_IDS).forEach((id) => {
    const section = document.getElementById(id);
    if (section) {
      section.hidden = id !== targetId;
    }
  });

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    if (btn.dataset.view === viewKey) {
      btn.setAttribute("aria-current", "page");
    } else {
      btn.removeAttribute("aria-current");
    }
  });

  if (viewKey === "menu") {
    audio.playBgm("menu");
  } else if (viewKey === "map") {
    const active = getActiveProfile(appState.storage);
    appState.selectedMapLevel = Math.min(appState.selectedMapLevel, active.highestUnlocked);
    renderMap(appState.storage, appState.selectedMapLevel);
    audio.playBgm(getBiomeForLevel(appState.selectedMapLevel).id);
  } else if (viewKey === "leaderboard") {
    renderProfilesAndLeaderboard(appState.storage);
  } else if (viewKey === "play") {
    if (!appState.level) {
      startStoryLevel(getActiveProfile(appState.storage).highestUnlocked, false);
    }
    audio.playBgm(appState.biomeId);
  }

  const mainEl = document.getElementById("app-main");
  if (mainEl) {
    mainEl.focus();
  }
}

function updatePlayHud() {
  const stageBadge = document.getElementById("hud-stage-badge");
  const scoreBadge = document.getElementById("hud-score-badge");
  const eqDisplay = document.getElementById("equation-display");
  const nextBtn = document.getElementById("btn-next-level");
  const checkBtn = document.getElementById("btn-check");

  if (stageBadge && appState.level) {
    stageBadge.textContent = appState.mode === "endless"
      ? `Modo Infinito · Ola ${appState.level.levelNumber}`
      : `Nivel ${appState.level.levelNumber} · ${BIOME_LABELS[appState.biomeId]}`;
  }

  if (scoreBadge) {
    scoreBadge.hidden = appState.mode !== "endless";
    scoreBadge.textContent = `Racha: ${appState.endlessStreak} · Puntos: ${appState.endlessScore}`;
  }

  if (eqDisplay && appState.level) {
    eqDisplay.textContent = formatExpanded(appState.level);
  }

  if (nextBtn) {
    nextBtn.hidden = !appState.levelSolved;
  }
  if (checkBtn) {
    checkBtn.hidden = appState.levelSolved;
  }
}

function selectFirstAvailableTrayKind() {
  const order = ["pos_x2", "pos_x", "neg_x", "pos_unit", "neg_unit"];
  appState.selectedTrayKind = order.find((k) => (appState.tray[k] || 0) > 0) || null;
}

function loadPlayLevel(levelModel, biomeId, showDialogue = false) {
  appState.level = levelModel;
  appState.placedTiles = [];
  appState.tray = createInitialTray(levelModel);
  appState.selectedPlacedId = null;
  appState.nullPairsLoaned = 0;
  appState.levelSolved = false;
  selectFirstAvailableTrayKind();
  setBiomeTheme(biomeId);

  updatePlayHud();
  renderTray(appState);
  renderBoard(appState);
  setFeedbackBanner("Selecciona una ficha de la bandeja y haz clic en el tablero para colocarla.", "neutral");
  navigateToView("play");

  if (showDialogue && Object.hasOwn(STORY_DIALOGUES, levelModel.levelNumber) && !appState.seenDialogueLevels.has(levelModel.levelNumber)) {
    appState.seenDialogueLevels.add(levelModel.levelNumber);
    openDialogueSequence(STORY_DIALOGUES[levelModel.levelNumber]);
  }
}

function startStoryLevel(levelNumber, showDialogue = true) {
  const active = getActiveProfile(appState.storage);
  const clamped = Math.max(1, Math.min(active.highestUnlocked, levelNumber));
  appState.mode = "story";
  const levelModel = generateStoryLevel(clamped);
  const biome = getBiomeForLevel(clamped);
  loadPlayLevel(levelModel, biome.id, showDialogue);
}

function startEndlessRound(roundNumber) {
  appState.mode = "endless";
  if (roundNumber === 1) {
    appState.endlessStreak = 0;
    appState.endlessScore = 0;
    appState.endlessRunId = `run_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  }
  const levelModel = generateEndlessLevel(roundNumber, appState.level);
  loadPlayLevel(levelModel, ENDLESS_BIOME.id, false);
}

function openDialogueSequence(lines) {
  if (!lines || lines.length === 0) {
    return;
  }
  appState.dialogueQueue = lines;
  appState.dialogueIndex = 0;
  renderCurrentDialogue();
  const dialog = document.getElementById("dialog-dialogue");
  if (dialog && !dialog.open) {
    dialog.showModal();
  }
  audio.playSfx("dialogue");
}

function renderCurrentDialogue() {
  const line = appState.dialogueQueue[appState.dialogueIndex];
  if (!line) {
    return;
  }
  const speakerEl = document.getElementById("dialogue-speaker");
  const textEl = document.getElementById("dialogue-text");
  const portraitEl = document.getElementById("dialogue-portrait");

  if (speakerEl) speakerEl.textContent = line.speaker;
  if (textEl) textEl.textContent = line.text;
  if (portraitEl instanceof HTMLImageElement) {
    portraitEl.src = line.portrait;
    portraitEl.alt = `Retrato de ${line.speaker}`;
  }
}

function placeOrMoveTileAt(col, row) {
  if (!appState.level || appState.levelSolved) {
    return;
  }

  const { cols, rows } = appState.level;

  if (appState.selectedPlacedId) {
    const idx = appState.placedTiles.findIndex((t) => t.id === appState.selectedPlacedId);
    if (idx !== -1) {
      const current = appState.placedTiles[idx];
      const clampedCol = Math.max(0, Math.min(cols - current.w, col));
      const clampedRow = Math.max(0, Math.min(rows - current.h, row));
      const candidate = { ...current, col: clampedCol, row: clampedRow };
      if (!canPlaceTile(appState.placedTiles, candidate, cols, rows, current.id)) {
        audio.playSfx("invalid");
        setFeedbackBanner("No hay espacio suficiente en esa posición.", "error");
        return;
      }
      appState.placedTiles[idx] = candidate;
      audio.playSfx("place");
      renderBoard(appState);
      return;
    }
  }

  const kind = appState.selectedTrayKind;
  if (!kind || (appState.tray[kind] || 0) <= 0) {
    setFeedbackBanner("Selecciona primero una ficha disponible de la bandeja.", "neutral");
    return;
  }

  const baseCount = createInitialTray(appState.level)[kind] || 0;
  const currentlyPlacedOfKind = appState.placedTiles.filter((t) => t.kind === kind).length;
  const isLoaned = currentlyPlacedOfKind >= baseCount;
  const draft = createTile(kind, 0, 0, isLoaned);
  const clampedCol = Math.max(0, Math.min(cols - draft.w, col));
  const clampedRow = Math.max(0, Math.min(rows - draft.h, row));
  draft.col = clampedCol;
  draft.row = clampedRow;

  if (!canPlaceTile(appState.placedTiles, draft, cols, rows)) {
    audio.playSfx("invalid");
    setFeedbackBanner("Esa casilla ya está ocupada o la ficha choca con otra.", "error");
    return;
  }

  appState.tray[kind] -= 1;
  appState.placedTiles.push(draft);
  appState.selectedPlacedId = draft.id;
  if (appState.tray[kind] <= 0) {
    selectFirstAvailableTrayKind();
  }

  audio.playSfx("place");
  renderTray(appState);
  renderBoard(appState);
}

function rotateSelectedTile() {
  if (!appState.level || !appState.selectedPlacedId || appState.levelSolved) {
    setFeedbackBanner("Selecciona una ficha en el tablero para rotarla.", "neutral");
    return;
  }

  const idx = appState.placedTiles.findIndex((t) => t.id === appState.selectedPlacedId);
  if (idx === -1) {
    return;
  }

  const current = appState.placedTiles[idx];
  const rotated = rotateTileClockwise(current);
  const { cols, rows } = appState.level;
  rotated.col = Math.max(0, Math.min(cols - rotated.w, rotated.col));
  rotated.row = Math.max(0, Math.min(rows - rotated.h, rotated.row));

  if (!canPlaceTile(appState.placedTiles, rotated, cols, rows, current.id)) {
    audio.playSfx("invalid");
    setFeedbackBanner("No hay espacio para rotar esa ficha ahí; muévela primero.", "error");
    return;
  }

  appState.placedTiles[idx] = rotated;
  audio.playSfx("rotate");
  renderBoard(appState);
}

function removeSelectedTile() {
  if (!appState.selectedPlacedId || appState.levelSolved) {
    return;
  }

  const idx = appState.placedTiles.findIndex((t) => t.id === appState.selectedPlacedId);
  if (idx === -1) {
    return;
  }

  const [removed] = appState.placedTiles.splice(idx, 1);
  appState.tray[removed.kind] = (appState.tray[removed.kind] || 0) + 1;
  appState.selectedTrayKind = removed.kind;
  appState.selectedPlacedId = null;

  audio.playSfx("pickup");
  renderTray(appState);
  renderBoard(appState);
}

function moveSelectedTileByDelta(dCol, dRow) {
  if (!appState.level || !appState.selectedPlacedId || appState.levelSolved) {
    return;
  }
  const idx = appState.placedTiles.findIndex((t) => t.id === appState.selectedPlacedId);
  if (idx === -1) {
    return;
  }
  const current = appState.placedTiles[idx];
  const candidate = { ...current, col: current.col + dCol, row: current.row + dRow };
  if (canPlaceTile(appState.placedTiles, candidate, appState.level.cols, appState.level.rows, current.id)) {
    appState.placedTiles[idx] = candidate;
    renderBoard(appState);
  }
}

function getTotalOwnedKind(kind) {
  const placed = appState.placedTiles.filter((t) => t.kind === kind).length;
  return placed + (appState.tray[kind] || 0);
}

function loanFromBarter(kind) {
  if (!appState.level || appState.levelSolved) {
    return;
  }

  const baseTray = createInitialTray(appState.level);
  const maxPosX = baseTray.pos_x + 4;
  const maxNegX = baseTray.neg_x + 4;

  if (kind === "null_pair") {
    if (appState.nullPairsLoaned >= 4 || getTotalOwnedKind("pos_x") >= maxPosX || getTotalOwnedKind("neg_x") >= maxNegX) {
      audio.playSfx("invalid");
      setFeedbackBanner("Máximo 4 pares nulos o fichas x adicionales por nivel.", "error");
      return;
    }
    appState.nullPairsLoaned += 1;
    appState.tray.pos_x += 1;
    appState.tray.neg_x += 1;
    appState.selectedTrayKind = "pos_x";
    audio.playSfx("loan");
    setFeedbackBanner("Préstamo recibido: +1 barra (+x) y +1 barra (−x). La suma total no cambia.", "loan");
  } else {
    const limit = kind === "pos_x" ? maxPosX : maxNegX;
    if (getTotalOwnedKind(kind) >= limit) {
      audio.playSfx("invalid");
      setFeedbackBanner(`Máximo 4 préstamos de ${kind === "pos_x" ? "+x" : "−x"} por nivel.`, "error");
      return;
    }
    appState.tray[kind] = (appState.tray[kind] || 0) + 1;
    appState.selectedTrayKind = kind;
    audio.playSfx("loan");
    setFeedbackBanner(`Préstamo recibido: +1 ficha ${kind === "pos_x" ? "+x" : "−x"}.`, "loan");
  }

  renderTray(appState);
}

function returnAllLoans() {
  if (!appState.level || appState.levelSolved) {
    return;
  }
  const baseTray = createInitialTray(appState.level);
  const placedCounts = { pos_x2: 0, pos_x: 0, neg_x: 0, pos_unit: 0, neg_unit: 0 };

  appState.placedTiles = appState.placedTiles.filter((t) => {
    const keep = placedCounts[t.kind] < baseTray[t.kind];
    if (keep) {
      placedCounts[t.kind] += 1;
    }
    return keep;
  });

  for (const k of Object.keys(baseTray)) {
    appState.tray[k] = Math.max(0, baseTray[k] - placedCounts[k]);
  }

  appState.nullPairsLoaned = 0;
  appState.selectedPlacedId = null;
  selectFirstAvailableTrayKind();
  audio.playSfx("loanReturn");
  renderTray(appState);
  renderBoard(appState);
  setFeedbackBanner("Se devolvieron todos los préstamos al Puesto de Trueque.", "neutral");
}

function checkCurrentBoard() {
  if (!appState.level || appState.levelSolved) {
    return;
  }

  const report = validateBoard(appState.placedTiles, appState.level);
  if (!report.isValid) {
    audio.playSfx("error");
    setFeedbackBanner(report.message, "error");
    return;
  }

  appState.levelSolved = true;
  audio.playSfx("success");

  if (appState.mode === "story") {
    appState.storage = recordStoryCompletion(appState.storage, appState.level.levelNumber);
    const completionNote = appState.level.levelNumber === TOTAL_STORY_LEVELS
      ? " ¡Has completado los 50 niveles del Modo Historia!"
      : "";
    setFeedbackBanner(`${report.message}${completionNote}`, "success");
  } else {
    appState.endlessStreak += 1;
    appState.endlessScore += appState.endlessStreak * 100;
    appState.storage = recordEndlessResult(
      appState.storage,
      appState.endlessStreak,
      appState.endlessScore,
      appState.endlessRunId
    );
    setFeedbackBanner(
      `${report.message} · ¡Racha ${appState.endlessStreak} (+${appState.endlessStreak * 100} pts)!`,
      "success"
    );
  }

  updatePlayHud();
  renderProfilesAndLeaderboard(appState.storage);
}

function advanceNextLevel() {
  if (!appState.level) {
    return;
  }
  audio.playSfx("next");

  if (appState.mode === "endless") {
    startEndlessRound(appState.level.levelNumber + 1);
    return;
  }

  if (appState.level.levelNumber >= TOTAL_STORY_LEVELS) {
    navigateToView("map");
    return;
  }
  startStoryLevel(appState.level.levelNumber + 1, true);
}

function handleAction(trigger) {
  const action = trigger.dataset.action;

  switch (action) {
    case "navigate":
      audio.playSfx("click");
      navigateToView(trigger.dataset.view);
      break;

    case "preview-biome":
      audio.playSfx("click");
      setBiomeTheme(trigger.dataset.biome);
      break;

    case "select-map-biome": {
      const biomeId = trigger.dataset.biome;
      audio.playSfx("click");
      setBiomeTheme(biomeId);
      const card = document.getElementById(`biome-card-${biomeId}`);
      if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      break;
    }

    case "select-level": {
      const lvl = Number(trigger.dataset.level);
      if (Number.isFinite(lvl)) {
        audio.playSfx("click");
        appState.selectedMapLevel = lvl;
        const active = getActiveProfile(appState.storage);
        renderMap(appState.storage, lvl);
        renderMapInspector(lvl, active.highestUnlocked);
      }
      break;
    }

    case "play-selected-level":
      audio.playSfx("click");
      startStoryLevel(appState.selectedMapLevel, true);
      break;

    case "start-story": {
      audio.playSfx("click");
      const active = getActiveProfile(appState.storage);
      startStoryLevel(active.highestUnlocked, true);
      break;
    }

    case "start-endless":
      audio.playSfx("click");
      startEndlessRound(1);
      break;

    case "select-tile": {
      const kind = trigger.dataset.tileKind;
      if (kind && (appState.tray[kind] || 0) > 0) {
        appState.selectedTrayKind = kind;
        appState.selectedPlacedId = null;
        audio.playSfx("pickup");
        renderTray(appState);
        renderBoard(appState);
      }
      break;
    }

    case "select-placed-tile": {
      const tileId = trigger.dataset.tileId;
      appState.selectedPlacedId = appState.selectedPlacedId === tileId ? null : tileId;
      audio.playSfx("pickup");
      renderBoard(appState);
      break;
    }

    case "board-cell": {
      const col = Number(trigger.dataset.col);
      const row = Number(trigger.dataset.row);
      if (Number.isFinite(col) && Number.isFinite(row)) {
        placeOrMoveTileAt(col, row);
      }
      break;
    }

    case "rotate-tile":
      rotateSelectedTile();
      break;

    case "remove-tile":
      removeSelectedTile();
      break;

    case "reset-board":
      if (appState.level) {
        audio.playSfx("reset");
        loadPlayLevel(appState.level, appState.biomeId, false);
      }
      break;

    case "show-hint":
      if (appState.level) {
        audio.playSfx("hint");
        setFeedbackBanner(getLevelHint(appState.level), "loan");
      }
      break;

    case "loan-null-pair":
      loanFromBarter("null_pair");
      break;

    case "loan-pos-x":
      loanFromBarter("pos_x");
      break;

    case "loan-neg-x":
      loanFromBarter("neg_x");
      break;

    case "return-loans":
      returnAllLoans();
      break;

    case "check-board":
      checkCurrentBoard();
      break;

    case "next-level":
      advanceNextLevel();
      break;

    case "select-profile": {
      const profileId = trigger.dataset.profileId;
      if (profileId) {
        appState.storage = selectProfile(appState.storage, profileId);
        audio.playSfx("click");
        renderProfilesAndLeaderboard(appState.storage);
      }
      break;
    }

    case "delete-profile": {
      const profileId = trigger.dataset.profileId;
      if (profileId) {
        appState.storage = deleteProfile(appState.storage, profileId);
        audio.playSfx("reset");
        renderProfilesAndLeaderboard(appState.storage);
      }
      break;
    }

    case "reset-leaderboard":
      if (!appState.resetLeaderboardArmed) {
        appState.resetLeaderboardArmed = true;
        trigger.textContent = "Confirmar borrado de récords";
        setTimeout(() => {
          appState.resetLeaderboardArmed = false;
          trigger.textContent = "Reiniciar récords locales";
        }, 4000);
      } else {
        appState.resetLeaderboardArmed = false;
        trigger.textContent = "Reiniciar récords locales";
        appState.storage = clearLeaderboard(appState.storage);
        audio.playSfx("reset");
        renderProfilesAndLeaderboard(appState.storage);
      }
      break;

    case "open-dialog": {
      const dialog = document.getElementById(trigger.dataset.dialog || "");
      if (dialog && typeof dialog.showModal === "function" && !dialog.open) {
        audio.playSfx("click");
        dialog.showModal();
      }
      break;
    }

    case "close-dialog": {
      const dialog = trigger.closest("dialog");
      if (dialog && dialog.open) {
        dialog.close();
      }
      break;
    }

    case "dialogue-next": {
      appState.dialogueIndex += 1;
      if (appState.dialogueIndex >= appState.dialogueQueue.length) {
        const dialog = document.getElementById("dialog-dialogue");
        if (dialog && dialog.open) {
          dialog.close();
        }
      } else {
        audio.playSfx("dialogue");
        renderCurrentDialogue();
      }
      break;
    }

    case "toggle-mute": {
      const isMuted = audio.setMuted(!audio.isMuted());
      trigger.setAttribute("aria-pressed", String(isMuted));
      trigger.textContent = isMuted ? "Sonido: Silencio" : "Sonido: Activo";
      break;
    }

    default:
      break;
  }
}

function handleProfileSubmit(event) {
  event.preventDefault();
  const input = document.getElementById("player-name-input");
  const errorEl = document.getElementById("player-name-error");
  if (!(input instanceof HTMLInputElement) || !errorEl) {
    return;
  }

  const result = createProfile(appState.storage, input.value);
  if (!result.ok) {
    errorEl.textContent = result.error;
    audio.playSfx("invalid");
    input.focus();
    return;
  }

  appState.storage = result.data;
  errorEl.textContent = "";
  input.value = "";
  audio.playSfx("success");
  renderProfilesAndLeaderboard(appState.storage);
}

function handleBoardShortcuts(event) {
  if (appState.activeView !== "play") {
    return;
  }
  const activeTag = document.activeElement?.tagName;
  if (activeTag === "INPUT" || activeTag === "TEXTAREA") {
    return;
  }

  if (event.key === "r" || event.key === "R") {
    event.preventDefault();
    rotateSelectedTile();
  } else if (event.key === "Delete" || event.key === "Backspace") {
    if (appState.selectedPlacedId) {
      event.preventDefault();
      removeSelectedTile();
    }
  } else if (event.key === "ArrowLeft") {
    moveSelectedTileByDelta(-1, 0);
  } else if (event.key === "ArrowRight") {
    moveSelectedTileByDelta(1, 0);
  } else if (event.key === "ArrowUp") {
    moveSelectedTileByDelta(0, -1);
  } else if (event.key === "ArrowDown") {
    moveSelectedTileByDelta(0, 1);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  setBiomeTheme("spring");
  renderProfilesAndLeaderboard(appState.storage);

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    if (target.tagName === "DIALOG" && target.open) {
      target.close();
      return;
    }

    const trigger = target.closest("[data-action]");
    if (trigger instanceof HTMLElement) {
      handleAction(trigger);
    }
  });

  document.addEventListener("dblclick", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }
    const tileBtn = target.closest('[data-action="select-placed-tile"]');
    if (tileBtn instanceof HTMLElement && tileBtn.dataset.tileId) {
      appState.selectedPlacedId = tileBtn.dataset.tileId;
      rotateSelectedTile();
    }
  });

  document.addEventListener("keydown", handleBoardShortcuts);

  const profileForm = document.getElementById("profile-form");
  if (profileForm) {
    profileForm.addEventListener("submit", handleProfileSubmit);
  }
});
