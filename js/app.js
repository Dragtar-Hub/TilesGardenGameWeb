"use strict";

const BIOME_LABELS = Object.freeze({
  spring: "Pradera Primaveral",
  sakura: "Jardín de Sakura",
  autumn: "Cañón del Ámbar",
  burrow: "Gruta Bioluminiscente",
  winter: "Glaciar Invernal",
  celestial: "Santuario Celestial",
  endless_twilight: "Forja de Obsidiana"
});

const VIEW_IDS = Object.freeze({
  menu: "view-menu",
  map: "view-map",
  play: "view-play",
  leaderboard: "view-leaderboard"
});

function setBiomeTheme(biomeId) {
  const safeBiome = Object.hasOwn(BIOME_LABELS, biomeId) ? biomeId : "spring";
  document.documentElement.dataset.biome = safeBiome;

  const menuBiomeName = document.getElementById("menu-biome-name");
  if (menuBiomeName) {
    menuBiomeName.textContent = BIOME_LABELS[safeBiome];
  }

  document.querySelectorAll(".biome-pill").forEach((pill) => {
    const isMatch = pill.dataset.biome === safeBiome;
    pill.setAttribute("aria-pressed", String(isMatch));
  });
}

function navigateToView(viewKey) {
  const targetId = VIEW_IDS[viewKey];
  if (!targetId) {
    return;
  }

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

  const mainEl = document.getElementById("app-main");
  if (mainEl) {
    mainEl.focus();
  }
}

function openDialogById(dialogId) {
  const dialog = document.getElementById(dialogId);
  if (dialog && typeof dialog.showModal === "function" && !dialog.open) {
    dialog.showModal();
  }
}

function handleAction(trigger) {
  const action = trigger.dataset.action;

  switch (action) {
    case "navigate":
      navigateToView(trigger.dataset.view);
      break;

    case "preview-biome":
      setBiomeTheme(trigger.dataset.biome);
      break;

    case "select-map-biome": {
      const biomeId = trigger.dataset.biome;
      setBiomeTheme(biomeId);
      const card = document.getElementById(`biome-card-${biomeId}`);
      if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      break;
    }

    case "start-story": {
      setBiomeTheme("spring");
      const scoreBadge = document.getElementById("hud-score-badge");
      const stageBadge = document.getElementById("hud-stage-badge");
      if (scoreBadge) {
        scoreBadge.hidden = true;
      }
      if (stageBadge) {
        stageBadge.textContent = `Nivel 1 · ${BIOME_LABELS.spring}`;
      }
      navigateToView("play");
      break;
    }

    case "start-endless": {
      setBiomeTheme("endless_twilight");
      const scoreBadge = document.getElementById("hud-score-badge");
      const stageBadge = document.getElementById("hud-stage-badge");
      if (scoreBadge) {
        scoreBadge.hidden = false;
      }
      if (stageBadge) {
        stageBadge.textContent = `Modo Infinito · ${BIOME_LABELS.endless_twilight}`;
      }
      navigateToView("play");
      break;
    }

    case "open-dialog":
      openDialogById(trigger.dataset.dialog);
      break;

    case "close-dialog": {
      const dialog = trigger.closest("dialog");
      if (dialog && dialog.open) {
        dialog.close();
      }
      break;
    }

    case "toggle-mute": {
      const pressed = trigger.getAttribute("aria-pressed") === "true";
      const next = !pressed;
      trigger.setAttribute("aria-pressed", String(next));
      trigger.textContent = next ? "Sonido: Silencio" : "Sonido: Activo";
      break;
    }

    default:
      break;
  }
}

function validateProfileForm(event) {
  event.preventDefault();
  const input = document.getElementById("player-name-input");
  const errorEl = document.getElementById("player-name-error");
  if (!input || !errorEl) {
    return;
  }

  const cleanName = input.value.trim();
  if (cleanName.length < 2 || cleanName.length > 24) {
    errorEl.textContent = "Ingresa un nombre válido entre 2 y 24 caracteres.";
    input.focus();
    return;
  }

  errorEl.textContent = "";
  const headerName = document.getElementById("header-profile-name");
  const activeName = document.getElementById("active-profile-name");
  if (headerName) {
    headerName.textContent = cleanName;
  }
  if (activeName) {
    activeName.textContent = cleanName;
  }
  input.value = "";
}

document.addEventListener("DOMContentLoaded", () => {
  setBiomeTheme("spring");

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

  const profileForm = document.getElementById("profile-form");
  if (profileForm) {
    profileForm.addEventListener("submit", validateProfileForm);
  }
});
