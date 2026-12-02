# DEPENDENCY_RFC.md — Dependency Governance (COP2830 §5.0)

## Certification: Zero External Framework & Utility Dependencies

In strict compliance with **COP2830 §1.0 (Zero-Framework Mandate)** and **§5.0 (Dependency Governance)**, **Tiles Garden Web** uses **zero** external CSS frameworks, **zero** JavaScript frameworks, and **zero** third-party runtime utility libraries.

| Resource | Type | Source | License / Size | Justification |
| :--- | :--- | :--- | :--- | :--- |
| HTML5 / CSS3 / Vanilla ES6+ | Native Web Platform | Built-in Browser APIs | 0 KB external | Full native `<dialog>`, CSS Grid/Flexbox, `:root` HSL tokens, ES6 modules, and `localStorage`. |
| `Nunito-Variable.ttf` | Self-hosted Web Font | `assets/fonts/Nunito-Variable.ttf` | SIL Open Font License 1.1 (`assets/fonts/Nunito-OFL.txt`) | Local font asset bundled directly in repo (no third-party CDN requests, compatible with `font-src 'self'` CSP). |

No `[DEPENDENCY RFC]` approvals are pending.
