"use strict";

(function () {
  if (window.__TILES_GARDEN_LAUNCHER_BOOTED__) {
    return;
  }
  window.__TILES_GARDEN_LAUNCHER_BOOTED__ = true;

  const VERSION_TAG = "85e85e413d";
  const PRIMARY_URL =
    "https://tilesgardengameweb.enison2400.workers.dev/?v=" + VERSION_TAG;
  const BACKUP_URL =
    "https://dragtar-hub.github.io/TilesGardenGameWeb/?v=" + VERSION_TAG;
  const PROBE_TIMEOUT_MS = 4000;

  const frame = document.getElementById("game-frame");
  const loader = document.getElementById("loader");
  const loaderText = document.getElementById("loader-text");

  frame.addEventListener("load", function () {
    loader.setAttribute("aria-busy", "false");
    loader.classList.add("is-hidden");
    setTimeout(function () {
      loader.classList.add("is-removed");
    }, 400);
  });

  (async function bootWithFailover() {
    const controller = new AbortController();
    const timer = setTimeout(function () {
      controller.abort();
    }, PROBE_TIMEOUT_MS);

    try {
      const resp = await fetch(PRIMARY_URL, {
        method: "GET",
        mode: "cors",
        cache: "no-store",
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (resp.ok) {
        frame.src = PRIMARY_URL;
        return;
      }
    } catch (_err) {
      clearTimeout(timer);
    }

    loaderText.textContent =
      "Servidor principal no disponible — iniciando respaldo en GitHub Pages...";
    frame.src = BACKUP_URL;
  })();
})();
