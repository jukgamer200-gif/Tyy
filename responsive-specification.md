# Responsive Specification — REXACLOUD (`https://nova.dezerx.com/vps`)

## 1. Breakpoint System
Standard Tailwind CSS v4 breakpoints matching the reference chunks:
- **`sm` (`>= 640px`)**: 2-column feature grids, horizontal header/currency alignment, visible `CLIENT SPACE` button in navbar.
- **`md` (`>= 768px`)**: Desktop horizontal navigation links replace mobile hamburger menu; 2-column Hero layout; 2-column FAQ layout with sticky `/minecraft-skins.png` character illustration; 2-column Dedicated server grid.
- **`lg` (`>= 1024px`)**: Sticky `248px` left filter sidebar (`lg:w-[248px] lg:flex-shrink-0 lg:sticky lg:top-24`) appears alongside the main plan list; 6-column Bento feature grid (`lg:grid-cols-6`); 4-column Game selector grid; 4-column Footer grid.
- **`xl` (`>= 1280px`)**: VPS plan cards transition from stacked 2-column spec grids into single-row horizontal bars (`xl:flex-row xl:items-center`) with vertical `1px` dividers (`hidden xl:block self-stretch w-px bg-[var(--border-primary)]`) and `xl:grid-cols-[1fr_1.2fr_1.2fr_0.7fr]`.

## 2. Mobile Navigation (`< 768px`)
- Hamburger button (`Menu` / `X` icons with 90-degree Framer Motion rotation) toggles `#mobile-menu`.
- Mobile drawer (`bg-white dark:bg-[#10121b] border-t`) expands with `AnimatePresence` (`height: 0 -> auto`), containing:
  - Split-button accordion for `Games` (revealing a 2-column `aspect-[16/10]` scrollable game banner grid).
  - Split-button accordion for `Legal` (`Terms of Service`, `Privacy Policy`).
  - Direct links with right chevron for `Cloud / VPS`, `VDS`, `Dedicated`, `Discord Bot`, `WebHosting`, `REA + Ghidra Lab`.
  - Bottom utility tray with Language selector, Theme toggle, Social icons, and full-width `CLIENT SPACE` button.

## 3. Mobile Filter Drawer (`< 1024px` on `/vps`, `/vds`, `/dedicated`)
- Below `lg`, the `248px` sidebar is hidden by default and controlled by a full-width toggle button:
  `lg:hidden flex items-center justify-center gap-2 w-full mb-4 px-4 py-3 rounded-2xl border border-secondary bg-white/60 dark:bg-gray-950/40`
- Active search/filter state renders a glowing indicator dot (`w-2 h-2 rounded-full button-primary`) inside the mobile filter toggle button.
