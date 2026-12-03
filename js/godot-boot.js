"use strict";

const GODOT_CONFIG = {
  args: [],
  canvasResizePolicy: 2,
  emscriptenPoolSize: 8,
  ensureCrossOriginIsolationHeaders: false,
  executable: "index",
  experimentalVK: false,
  fileSizes: { "index.pck": 12473636, "index.wasm": 39514754 },
  focusCanvas: true,
  gdextensionLibs: [],
  godotPoolSize: 4,
};
const GODOT_THREADS_ENABLED = false;
const engine = new Engine(GODOT_CONFIG);

(function () {
  const statusOverlay = document.getElementById("status");
  const statusProgress = document.getElementById("status-progress");
  const statusNotice = document.getElementById("status-notice");

  let initializing = true;
  let statusMode = "";

  function setStatusMode(mode) {
    if (statusMode === mode || !initializing) {
      return;
    }
    if (mode === "hidden") {
      statusOverlay.setAttribute("aria-busy", "false");
      statusOverlay.remove();
      initializing = false;
      return;
    }
    statusOverlay.dataset.mode = mode;
    statusOverlay.setAttribute("aria-busy", mode === "progress" ? "true" : "false");
    statusMode = mode;
  }

  function setStatusNotice(text) {
    while (statusNotice.lastChild) {
      statusNotice.removeChild(statusNotice.lastChild);
    }
    const lines = text.split("\n");
    lines.forEach(function (line) {
      statusNotice.appendChild(document.createTextNode(line));
      statusNotice.appendChild(document.createElement("br"));
    });
  }

  function displayFailureNotice(err) {
    console.error(err);
    if (err instanceof Error) {
      setStatusNotice(err.message);
    } else if (typeof err === "string") {
      setStatusNotice(err);
    } else {
      setStatusNotice("An unknown error occurred.");
    }
    setStatusMode("notice");
    initializing = false;
  }

  const missing = Engine.getMissingFeatures({
    threads: GODOT_THREADS_ENABLED,
  });

  if (missing.length !== 0) {
    if (
      GODOT_CONFIG["serviceWorker"] &&
      GODOT_CONFIG["ensureCrossOriginIsolationHeaders"] &&
      "serviceWorker" in navigator
    ) {
      let serviceWorkerRegistrationPromise;
      try {
        serviceWorkerRegistrationPromise = navigator.serviceWorker.getRegistration();
      } catch (_err) {
        serviceWorkerRegistrationPromise = Promise.reject(
          new Error("Service worker registration failed.")
        );
      }
      Promise.race([
        serviceWorkerRegistrationPromise
          .then(function (registration) {
            if (registration != null) {
              return Promise.reject(new Error("Service worker already exists."));
            }
            return registration;
          })
          .then(function () {
            return engine.installServiceWorker();
          }),
        new Promise(function (resolve) {
          setTimeout(resolve, 2000);
        }),
      ])
        .then(function () {
          window.location.reload();
        })
        .catch(function (err) {
          console.error("Error while registering service worker:", err);
        });
    } else {
      const missingMsg =
        "Error\nThe following features required to run Godot projects on the Web are missing:\n";
      displayFailureNotice(missingMsg + missing.join("\n"));
    }
  } else {
    setStatusMode("progress");
    engine
      .startGame({
        onProgress: function (current, total) {
          if (current > 0 && total > 0) {
            statusProgress.value = current;
            statusProgress.max = total;
          } else {
            statusProgress.removeAttribute("value");
            statusProgress.removeAttribute("max");
          }
        },
      })
      .then(function () {
        setStatusMode("hidden");
      }, displayFailureNotice);
  }
})();
