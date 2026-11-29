# Interaction & Animation Map — REXACLOUD (`https://nova.dezerx.com/vps`)

## 1. Navigation & Header Interactions
- **Promo Coupon Copy (`WELCOME`)**:
  - Clicking the `WELCOME` badge copies the code to `navigator.clipboard`, spawns 200 canvas confetti particles (`gravity: 0.3`), and opens a spring-animated modal (`scale: 0.8 -> 1`, `damping: 25, stiffness: 300`) with a rotating checkmark (`rotate: -180 -> 0`).
- **Games Mega-Dropdown Hover**:
  - Hovering `Games` in the desktop navbar sets `isGamesHovered = true`, activating a full-viewport background blur overlay (`fixed inset-0 z-40 pointer-events-none backdrop-blur-xl transition-opacity duration-300`) while revealing the `620px` 3-column game banner grid (`opacity-0 -translate-y-1 -> opacity-100 translate-y-0`).
  - Hovering individual game cards scales the background banner (`group-hover/game:scale-105`) and lightens the gradient overlay.
- **Nav Link Active & Hover Bar**:
  - Bottom pseudo-element (`after:h-[2px] after:bg-[var(--button-primary)] after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-300 after:origin-center`) paired with `hover-gradient` radial glow.

## 2. VPS / VDS / Dedicated Configurator Interactions
- **Location -> CPU Cross-Filtering**:
  - Selecting a location (`USA`, `Germany`, `Singapore`, `Netherlands`) checks `location.availableCpus`. If the currently selected CPU is not available in the new location, it automatically switches to `location.availableCpus[0]` and resets pagination to page 1.
  - Selecting a CPU (`AMD Ryzen 7` vs `AMD Ryzen 9`) filters the displayed plans array (`BVPS1`–`BVPS6` vs `PVPS1`–`PVPS6`) with staggered row entrance animations (`initial={{ opacity: 0, y: 16 }}`, `delay: 0.06 * index`).
- **Live Plan Search**:
  - Typing in the sidebar Search input filters plans in real time across `name`, `cpu`, `ram`, `storage`, `bandwidth`, and `price`. If zero plans match, an empty-state card with `CloudServerIcon` and a `Clear filters` button is rendered.
- **Currency Conversion**:
  - Switching currency in `CurrencySelector` immediately recalculates all displayed plan prices (`USD`, `EUR`, `GBP`, `CAD`, `AUD`, `JPY`) across the page.

## 3. Section Scroll & Auto-Cycle Animations
- **Hero 3D Title Rotator (`/`)**:
  - Cycles every 5 seconds through featured services using `AnimatePresence mode="wait"` with 3D perspective (`initial={{ opacity: 0, y: 30, rotateX: 90 }}`, `animate={{ opacity: 1, y: 0, rotateX: 0 }}`, `exit={{ opacity: 0, y: -30, rotateX: -90 }}`).
- **Panel Showcase Auto-Progress (`66144`)**:
  - A `100ms` interval increments progress by `2%` (5 seconds per tab). Reaching `100%` advances `activeIndex = (activeIndex + 1) % 4`. Clicking any tab manually jumps to that tab and resets progress to `0%`.
- **Bento DDoS SVG Telemetry (`79872`)**:
  - Animated SVG path drawing (`pathLength: 0 -> 1`) contrasting red attack traffic spikes (`#ef4444`) with flat blue mitigated clean traffic (`#0ea5e9`).
- **Interactive 3D Globe (`59682`)**:
  - Continuous `phi` rotation on `requestAnimationFrame` + pointer drag delta tracking with spring physics.
