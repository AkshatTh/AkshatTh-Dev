# Agent & Project Guide (`agent.md`)

Repository guidelines, architecture overview, and the agent skills used to design, refine, and verify this portfolio (`https://github.com/AkshatTh/AkshatTh-Dev.git`).

---

## Agent Skills Used

Local agent skill definitions live under `.agents/skills/` (gitignored so tool-specific prompts and playbooks stay out of version control). Below are the exact skills used on this project along with their upstream repositories and references:

| Skill | Version / Source | Link | Role in This Project |
| --- | --- | --- | --- |
| **frontend-design** | Anthropic (`anthropics/skills`) | [github.com/anthropics/skills/tree/main/skills/frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) | Established the 2D 8-bit RPG/retro visual direction, color discipline, typography pairing, and anti-template craft floor before implementation. |
| **impeccable** | Paul Bakaus (`pbakaus/impeccable`, v4.13.1) | [github.com/pbakaus/impeccable](https://github.com/pbakaus/impeccable) · [impeccable.style](https://impeccable.style) | Iterative visual polish (`polish`, `clarify`, `audit`, `critique`, `harden`, `colorize`, `animate`, `distill`) — improved readability, contrast, smooth day-to-night transitions, expandable card ergonomics, and scenery polish. |
| **web-design-guidelines** | Vercel (`vercel-labs/agent-skills`, v1.1.0) | [github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines) · [Pinned Guidelines Spec](https://github.com/vercel-labs/web-interface-guidelines/blob/434b7f91364665f2f733b310ec54809bf8f37937/command.md) | Audited accessibility, semantic HTML, focus states, motion sensitivity (`prefers-reduced-motion`), keyboard interactions, and dark/light readability compliance. |
| **playwright-visual-audit** | Project-local custom skill (powered by Playwright) | [playwright.dev](https://playwright.dev) · [github.com/microsoft/playwright](https://github.com/microsoft/playwright) | Automated headless Chromium inspection across desktop & mobile viewports, scroll progression, day/night cycle verification, and zero-console-error checks. |

### Re-installing Upstream Skills Locally

If setting up on a fresh machine, upstream skills can be installed into `.agents/skills/` (already gitignored):

```bash
npx skills add anthropics/skills --skill frontend-design
npx impeccable install
npx skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines
```

---

## Project Overview

Dual-mode interactive developer portfolio built with **React 19**, **TypeScript**, **Vite 8**, and **Tailwind CSS v4**:

- **Scroll Quest Mode (`src/components/ScrollQuest.tsx`)**: Parallax 2D 8-bit scrollable experience featuring four selectable background themes (*CityScape*, *Rice Paddy Fields*, *Multistory Mall*, *Monster Attack*), deterministic building/scenery lighting, smooth scroll-driven day-to-night palette interpolation, pixel typography, and a unified expandable **Projects** showcase.
- **Overworld RPG Mode (`src/game/OverworldCanvas.tsx`)**: Playable 2D pixel-art map with keyboard/touch movement, interactive NPCs & stations, HUD (`src/components/RpgHud.tsx`), dialog boxes (`src/components/RpgDialog.tsx`), detail cartridge modal (`src/components/CartridgeModal.tsx`), and optional Web Audio chiptune synthesizer (`src/audio/chiptune.ts`).
- **Resume Asset**: Served statically from `public/Akshat_Thakur_Resume.pdf`.

---

## Project Structure

```text
public/
  Akshat_Thakur_Resume.pdf
  favicon.svg
  icons.svg
src/
  App.tsx
  index.css
  main.tsx
  audio/
    chiptune.ts
  components/
    CartridgeModal.tsx
    RpgDialog.tsx
    RpgHud.tsx
    ScrollQuest.tsx
  data/
    portfolio.ts
  game/
    OverworldCanvas.tsx
    ScrollParallaxCanvas.tsx
    dayCycle.ts
    pixelSprites.ts
    worldMap.ts
```

---

## Common Commands

```bash
npm install        # Install dependencies
npm run dev        # Start Vite development server
npm run build      # Type-check (tsc -b) and build production bundle (vite build)
npm run lint       # Run oxlint across the repository
npm run preview    # Preview the built production bundle locally
```

---

## Conventions for Agents Working in This Repo

1. **Keep Skills & Scratch Files Out of Git**: Never commit `.agents/`, `.claude/`, `.gemini/`, Playwright reports/screenshots, or `.env*` files. Keep `.gitignore` updated if new agent tools are introduced.
2. **Single Source of Truth for Content**: Update portfolio copy, projects, experience, education, and skills in `src/data/portfolio.ts` rather than duplicating data inside canvas renderers or UI components.
3. **Deterministic Canvas Rendering**: Background scenes in `src/game/ScrollParallaxCanvas.tsx` and `src/game/OverworldCanvas.tsx` must derive per-building/window lighting and entity placement deterministically (never `Math.random()` inside `requestAnimationFrame` loops).
4. **Verify Before Finishing**: Always run `npm run lint` and `npm run build` after changes, and verify interactive views visually with Playwright when modifying UI or canvas rendering.
