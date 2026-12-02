# WEB_MIGRATION_PLAN — Migración Web 100% Local (COP2830 + CDN + Blackboard)

> **Propósito:** Hoja de ruta técnica para migrar **Algebra Tiles Garden Game** a una aplicación Web nativa 100% del lado del cliente (HTML5 semántico + CSS modular + Vanilla ES6+ JS), sin servidor externo, sin API REST y sin base de datos remota, cumpliendo con los requisitos de **COP2830: Web Development I** y las buenas prácticas de *Fundamentals of Web Development (3.ª Ed.)*.

---

## 1. Arquitectura Objetivo (100% Cliente + CDN)

La aplicación funciona completamente en el navegador del estudiante usando `localStorage` para persistencia local de perfiles, progreso de niveles y Salón de la Fama local:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ 1. BLACKBOARD / NAVEGADOR DEL ESTUDIANTE (HTTPS)                        │
│    - Carga index.html                                                   │
│    - Aplica CSP estricta (sin scripts ni estilos inline)                │
│    - Ejecuta el juego localmente en el navegador                        │
│    - Guarda perfiles, progreso y récords en localStorage                │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │ Carga CSS, JS ES6+, imágenes y audio
                                │ vía HTTPS desde el CDN
                                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ 2. CDN ESTÁTICO GRATUITO (Cloudflare Pages + GitHub)                    │
│    - Repositorio GitHub: Dragtar-Hub/TilesGardenGameWeb                 │
│    - Despliegue automático en Cloudflare Pages (SSL + Brotli + _headers)│
│    - Sirve css/, js/ y assets/ (todo en minúsculas)                     │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Qué se conserva y qué se traduce del proyecto original

| Componente Original | Destino en `web/` | Estrategia |
| :--- | :--- | :--- |
| `assets/` (fondos, fichas, personajes, mapa, fuente Nunito, audio) | `web/assets/` | Copia directa (sin archivos `.import`). |
| `WarmPasturePalette.cs` y temas | `web/css/tokens.css` | Tokens `:root` en HSL por bioma, escala tipográfica `rem` y espaciado. |
| Escenas (`MainMenu`, `LevelSelectMap`, `Main`, `DialogueBox`, `ArcadeProfileModal`) | `web/index.html` + `css/` + `js/ui/` | Maquetación HTML5 semántica + CSS Grid/Flexbox Mobile-First + renderizado DOM seguro. |
| `AlgebraLevel.cs`, `GeometryValidator.cs`, `StoryLevelGenerationStrategy`, `EndlessLevelGenerationStrategy`, `AlgebraTileFactory` | `web/js/domain/` | Traducción pura a módulos Vanilla ES6+ (`"use strict"`). |
| Perfiles y Salón de la Fama | `web/js/state/` | Persistencia local en `localStorage` validada y sanitizada. |
| `AudioManager.cs` | `web/js/audio/` | Controlador Web Audio / `<audio>` HTML5 con control de volumen y silencio. |

---

## 3. Fases de Ejecución

### Fase 0 — Gobernanza y Repositorio (Completada)
- [x] Repositorio dedicado en GitHub (`Dragtar-Hub/TilesGardenGameWeb`).
- [x] `GEMINI.md` en la raíz con la **Front-End System Constitution** (HTML5 semántico, `:root`, Vanilla ES6+ con delegación de eventos, cero `eval()`/`innerHTML`, `textContent`, CSP).
- [x] Plan limpio sin API, servidor ni base de datos externa.
- [x] Archivo `_headers` para Cloudflare Pages.

### Fase 1 — Estructura de Carpetas y Assets (Completada)
- [x] Convención estricta en **minúsculas** para todas las carpetas y archivos.
- [x] Esqueleto inicial: `index.html`, `css/{reset,tokens,layout,components}.css`, `js/app.js`, subdirectorios `js/{domain,state,ui,audio}/` y `assets/`.

### Fase 2 — HTML5 Semántico y Accesibilidad WCAG 2.1 AA (Completada)
- [x] Estructura con `<header>`, `<nav>`, un único `<main>`, `<section>`, `<article>`, `<dialog>` nativo y `<table>` accesible (`<caption>`, `<thead>`, `<th scope="col">`) para el Salón de la Fama local.
- [x] Cero `<div>` usados como botones; `<label for="...">` en todos los campos; regiones `aria-live="polite"` para retroalimentación matemática; navegación completa por teclado.

### Fase 3 — CSS Modular, Tokens `:root` y Diseño Responsivo (Completada)
- [x] Variables HSL en `:root` para *Warm Pasture* y los 6 biomas + Endless Twilight.
- [x] Diseño **Mobile-First** con CSS Grid (macro-estructura), Flexbox (micro-estructura), unidades relativas (`rem`, `%`, `vw`/`vh`), `border-box` universal y transiciones explícitas.

### Fase 4 — Motor de Juego en Vanilla ES6+ (Completada)
- [x] Traducir lógica matemática (`AlgebraLevel`, estrategias Historia/Infinito, fábrica de fichas `±x²`, `±x`, `±1` y `GeometryValidator`).
- [x] Tablero interactivo con **delegación de eventos** y atributos `data-*`.
- [x] Gestión de estado local y persistencia segura en `localStorage` (perfiles locales + Salón de la Fama local).

### Fase 5 — Auditoría Red-Team de Seguridad y Calidad (Completada)
- [x] Auditoría adversarial sobre todo el código JS/DOM: cero `innerHTML`, `outerHTML`, `document.write`, `eval`, `Function()` o atributos `on*`.
- [x] Pruebas de payloads XSS en nombres de perfil confirmando renderizado inocuo vía `textContent`.
- [x] Documentación COP2830 (`SECURITY_AUDIT.md`, `DEPENDENCY_RFC.md`, `LIVE_DEFENSE_GUIDE.md`) e integridad de referencias HTML/CSS/ES6 verificadas.

### Fase 6 — Despliegue en Cloudflare Pages y Entrega en Blackboard (Completada)
- [x] Desplegado en Cloudflare CDN: `https://tilesgardengameweb.enison2400.workers.dev/` (HTTPS + CORS `*` verificados).
- [x] Generado `blackboard/index.html` apuntando al CDN con CSP estricta y resolución de assets vía `import.meta.url`.
- [x] Respaldo autocontenido generado (`tiles-garden-blackboard-backup.zip`) y documentación completa (`LIVE_DEFENSE_GUIDE.md`) lista para la defensa en vivo.
