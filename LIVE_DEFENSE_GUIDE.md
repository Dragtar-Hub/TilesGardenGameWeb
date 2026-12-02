# LIVE_DEFENSE_GUIDE.md — Guía Rápida para la Defensa en Vivo (10% COP2830)

> **Objetivo:** Dominar cómo funciona tu código JavaScript sin IA, para poder modificar el estado, el DOM o los eventos en vivo durante la evaluación del profesor.

---

## 1. Mapa Mental de los Archivos Clave

| Archivo | Qué hace |
| :--- | :--- |
| `index.html` | Estructura semántica (4 `<section>`, `<dialog>`, `<table>`, `<template>`). |
| `css/tokens.css` | Variables `:root` en HSL para los 7 biomas (`[data-biome="..."]`). |
| `js/app.js` | Estado central (`appState`), delegación de eventos (`data-action`) y flujo de juego. |
| `js/ui/board-ui.js` | Dibuja tablero, bandeja, mapa y tabla usando `createElement`, `<template>` y `textContent`. |
| `js/domain/algebra-engine.js` | 50 niveles Historia, generador Infinito y formato polinómico. |
| `js/domain/geometry-validator.js` | Valida rectángulo sólido, contactos `±1` y factorización `(αx + A)(βx + B)`. |
| `js/state/storage.js` | Lee/escribe `localStorage` bajo la clave `"tiles_garden_web_v1"`. |

---

## 2. Los 4 Patrones que Debes Explicar en 30 Segundos

1. **Estado Único (`appState` en `js/app.js`):**
   - Guarda la vista actual (`activeView`), el nivel (`level`), las fichas colocadas (`placedTiles`), la bandeja (`tray`), el modo (`"story"` o `"endless"`) y los datos persistentes (`storage`).
   - **Regla:** Cambia primero `appState`, luego llama a `renderBoard(appState)` o `renderTray(appState)` para actualizar el DOM.
2. **Delegación de Eventos (`document.addEventListener("click", ...)`):**
   - No hay `onclick=""` en el HTML ni cientos de listeners en cada casilla.
   - Un solo listener en `document` usa `event.target.closest("[data-action]")` y lee `trigger.dataset.action` en un `switch`.
3. **Renderizado Seguro sin `innerHTML`:**
   - Se clonan etiquetas `<template>` con `tpl.content.cloneNode(true)` o se crean nodos con `document.createElement(...)`.
   - Todo texto dinámico entra por `.textContent = ...` (inmune a XSS).
4. **Estilos sin `.style.` inline:**
   - Posición en el tablero = clases CSS Grid (`col-1`..`col-20`, `row-1`..`row-11`, `span-w-3`).
   - Tema de bioma = `document.documentElement.dataset.biome = "sakura"`.

---

## 3. Ejercicios Típicos de Pizarrón / Editor en Vivo

- **Cambio 1 — Cambiar puntos por ola en Modo Infinito:**
  En `js/app.js`, función `checkCurrentBoard()`: cambia `appState.endlessScore += appState.endlessStreak * 100;` por el nuevo multiplicador.
- **Cambio 2 — Agregar un nuevo botón con delegación:**
  1. En `index.html`: `<button type="button" class="btn btn--secondary" data-action="mi-accion">Texto</button>`.
  2. En `js/app.js` dentro de `handleAction(trigger)`: agrega `case "mi-accion": ... break;`.
- **Cambio 3 — Mostrar un dato extra en el DOM de forma segura:**
  Selecciona el nodo con `document.getElementById("...")` y asigna `el.textContent = ...` (nunca `innerHTML`).
