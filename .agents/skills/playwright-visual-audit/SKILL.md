---
name: playwright-visual-audit
description: Project-local Playwright visual verification and scroll/viewport inspection workflow for this portfolio.
---

# Playwright Visual Audit (Project-Local)

Use Playwright (`playwright` devDependency + Chromium) to capture real rendered screenshots of the live Vite app across desktop (`1440x900`) and mobile (`390x844`) viewports and across scroll milestones (Hero, Laptop Zoom, Background, Coffee-Bean DNA Helix, Night Owl dark transition, Projects, Resume, Contact).

## Workflow
1. Ensure the Vite dev server is running (`npm run dev -- --port 5173`).
2. Run a Playwright script that checks:
   - Zero `console.error` or uncaught `pageerror`
   - Zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`)
   - Computed styles, contrast, font loading (`document.fonts.ready`), theme flip (`data-theme="dark"`), and canvas WebGL presence
   - Screenshots saved to a temporary scratch folder inside the brain artifact directory for direct visual inspection with `read_file`.
3. Inspect each screenshot carefully, fix real visual or structural defects, rebuild/lint, and repeat.
