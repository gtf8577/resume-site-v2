# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server on `http://0.0.0.0:3001` |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Preview the production build locally |

## Architecture

This is a **single-page resume website** for 高腾飞 (Gao Tengfei), a senior frontend engineer. Built with **Vue 3 + Vite**, no router — navigation is smooth-scrolling between sections on one page.

### Data flow

All resume content lives in a single JSON file: [src/data/resume.json](src/data/resume.json). Every section component receives `data` as a prop from [App.vue](src/App.vue). Components are **pure presentation** — to update resume content, edit the JSON file, not the components.

### Component tree

```
App.vue
├── MouseGlow.vue          — custom cursor (ambient glow + sharp dot)
├── AppNav.vue             — fixed top nav, hides links when scrolled
├── HeroSection.vue        — name, title, tags, scroll-down indicator
├── AboutSection.vue       — bio + detail grid
├── SkillsSection.vue      — skill bars with animated fill
├── ExperienceSection.vue  — timeline with vertical bar
├── ProjectsSection.vue    — project cards with stats & highlights
└── ContactFooter.vue      — phone/email links + copyright
```

### Composables (`src/composables/`)

- **`useMouseFollower.js`** — Tracks mouse position with `requestAnimationFrame`-based lerp (0.08 factor) for smooth following. Provides `x`, `y`, `isMoving`, `isVisible` refs. Used by `MouseGlow.vue`.
- **`useScrollReveal.js`** — Wraps `IntersectionObserver` to trigger reveal animations when an element enters the viewport. Returns `elRef` (template ref to bind) and `isRevealed` (boolean). Default threshold 0.15. Every section component uses this.

### Design system

Apple-inspired dark minimalist design. CSS custom properties defined in `:root` in [src/styles/global.css](src/styles/global.css):
- Background: `#000000` (pure black), elevated surfaces: `#0d0d0d`
- Accent: `#0071e3` (Apple blue)
- Font stack: Inter + Noto Sans SC
- Max content width: 980px
- Custom cursor replaces the native cursor globally (`cursor: none` on `html`)

### Animation patterns

- **Reveal on scroll**: Elements use `.reveal` (opacity 0, translateY 40px) → `.reveal.is-revealed` (opacity 1, translateY 0) with CSS transitions. The composable toggles `is-revealed`.
- **Stagger**: `.stagger > *` children get sequential `transition-delay` (0s through 0.7s) via `nth-child` rules, triggered when `.stagger.is-revealed`.
- **Hero**: Revealed immediately on mount via `requestAnimationFrame` in `App.vue`, not via IntersectionObserver.

### Responsive breakpoints

Single mobile breakpoint at `640px` in every component's scoped styles. Nav links hide on mobile; grids collapse to fewer columns.
