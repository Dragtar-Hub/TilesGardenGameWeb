# SECURITY_AUDIT.md — Adversarial AI Red-Team Security Audit (COP2830 §4.0)

> **Scope:** `web/index.html`, `web/css/*.css`, `web/js/**/*.js`, `web/_headers`  
> **Architecture:** 100% Client-Side, Zero-Framework Vanilla ES6+, `localStorage` persistence only (no backend, no API, no external database).

---

## 1. Threat Model

| Asset / Trust Boundary | Exposure | Threat Vectors |
| :--- | :--- | :--- |
| **DOM Rendering (`board-ui.js`, `app.js`)** | Untrusted player profile names, level labels, board states | DOM-based XSS via HTML/JS sink injection (`innerHTML`, `eval`, inline `on*` attributes) |
| **Client Storage (`storage.js`)** | `localStorage["tiles_garden_web_v1"]` editable via DevTools | JSON poisoning, oversized arrays (memory/DOM DoS), Unicode Bidi spoofing (`U+202E`), duplicate leaderboard inflation |
| **Game Input (`app.js`)** | Interactive board & Barter Stand actions | Unbounded tile loan spam causing DOM bloat, form submission hijacking |
| **HTTP / CSP Context (`index.html`, `_headers`)** | Embedded in Blackboard or served via Cloudflare Pages CDN | Unauthorized inline script execution, MIME sniffing, referrer/permission leakage |

---

## 2. Red-Team Audit Findings & Remediations

| ID | Severity | Finding | Remediation Applied |
| :--- | :--- | :--- | :--- |
| **RT-01** | Medium | `localStorage` JSON tampering & Unicode Bidi/control-char spoofing in player names; unbounded profile arrays; duplicate leaderboard entries per Endless run. | Added `MAX_PROFILES = 20`, `PROFILE_ID_RE` / `RUN_ID_RE` regex validation, `UNSAFE_UNICODE_RE` stripping in `sanitizePlayerName()`, numeric clamping (`streak <= 9999`, `score <= 99999999`), and in-place leaderboard updates per `runId` in `js/state/storage.js`. |
| **RT-02** | Low | Individual `+x` / `−x` loans in the Barter Stand lacked a per-level cap, and placed loaned tiles did not set `isLoaned = true` for `.board-tile--loaned` rendering. | Enforced max `+4` loaned `+x` and `+4` loaned `−x` tiles above the level base tray in `loanFromBarter()`, and set `isLoaned` dynamically in `placeOrMoveTileAt()` in `js/app.js`. |
| **RT-03** | Low | CSP `<meta>` omitted `form-action 'self'` and `_headers` lacked `Permissions-Policy`. | Added `form-action 'self';` to CSP in `index.html` and `Permissions-Policy: camera=(), microphone=(), geolocation=()` in `_headers`. |
| **RT-04** | Info | DOM XSS sink audit across HTML, CSS, and JS. | Confirmed **0** occurrences of `innerHTML`, `outerHTML`, `document.write`, `eval(`, `Function(`, `onclick=`, `onerror=`, `onload=`, `style=`, `<style`, or `.style.`. All dynamic rendering uses `textContent` and `<template>` cloning. |
| **RT-05** | Info | Client-side data confidentiality note. | No secrets, passwords, tokens, or PII are collected or stored; only non-sensitive game nicknames and local progress are saved in `localStorage`. |

---

## 3. Adversarial XSS Payload Matrix

Every dynamic string in the application (player profile name, active badge, profile list buttons, leaderboard table cells) is assigned exclusively via `Element.textContent`:

| Payload Tested (Design Verification) | Sink Used | Rendered Output | Result |
| :--- | :--- | :--- | :--- |
| `<img src=x onerror=alert(1)>` | `textContent` | Literal string `<img src=x onerror=alert(1)>` | **SAFE (No execution)** |
| `<script>alert('XSS')</script>` | `textContent` + Strict CSP | Literal string (truncated at 24 chars) | **SAFE (No execution)** |
| `" onmouseover="alert(1)` | `textContent` | Literal text inside `<button>`/`<td>` | **SAFE (No attribute injection)** |
| `\u202Eevil` (Bidi override) | `sanitizePlayerName()` | Control/Bidi chars stripped before storage | **SAFE (Neutralized)** |

---

## 4. Automated Verification Results

Executed via static analysis over `web/index.html`, `web/css/*.css`, and `web/js/**/*.js`:
- **XSS / Inline Sink Scan:** `0` forbidden sinks (`innerHTML`, `outerHTML`, `document.write`, `eval(`, `Function(`, `onclick=`, `onerror=`, `onload=`, `style=`, `<style`, `.style.`, `transition: all`).
- **CSP Enforcement:** Strict policy active (`default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; media-src 'self'; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self';`).
- **Asset & Module Integrity:** All `<link>`, `<script>`, `<img>`, CSS `url(...)`, and ES6 `import` paths verified against files on disk.
