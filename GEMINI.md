# Front-End System Constitution (GEMINI.md)

1. **MARKUP:** Use semantic HTML5 elements ONLY (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<footer>`, `<dialog>`, `<table>`). No `<div>` button hacks. Adhere to WCAG 2.1 AA accessibility guidelines and ARIA specifications.
2. **STYLING:** Consume `:root` CSS Custom Properties defined in `css/tokens.css` (and `css/style.css` if applicable). Use CSS Grid and Flexbox with Mobile-First responsive design. DO NOT generate inline styles or `<style>` blocks.
3. **SCRIPTING:** Use Vanilla ES6+ (`"use strict"`), modular ES6 files, and event delegation. Zero external CSS or JS frameworks (no Bootstrap, Tailwind, React, jQuery). NEVER use `eval()`, `Function()`, `document.write()`, or `innerHTML`.
4. **SECURITY:** Escape and render all dynamic text inputs using `textContent` exclusively to prevent DOM XSS. Enforce a strict Content Security Policy (CSP) `<meta>` tag with no `'unsafe-inline'`.
5. **DEPENDENCY GOVERNANCE (RFC PROTOCOL):** Any proposed external utility library requires a `[DEPENDENCY RFC]` entry in `DEPENDENCY_RFC.md` documenting accessible fallback capabilities and bundle weight before approval.
