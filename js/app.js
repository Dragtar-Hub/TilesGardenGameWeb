"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const bootStatus = document.getElementById("boot-status");
  if (bootStatus) {
    bootStatus.textContent = "Aplicación Web inicializada correctamente (ES6+ estricto, sin frameworks).";
  }
});
