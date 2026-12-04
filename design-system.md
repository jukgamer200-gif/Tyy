# Design System Specification — REXACLOUD (DezerNova Blueprint)

## 1. Color Tokens & CSS Custom Properties
Extracted directly from `/_next/static/chunks/3ptqarj4wik56.css`:

### Light Theme (`:root`)
- `--background`: `#ffffff` (Page canvas: `bg-gray-50` `#f9fafb`)
- `--foreground`: `#252525`
- `--icon-primary`: `#3b82f6`
- `--color-primary`: `#343434`
- `--color-secondary`: `#f7f7f7`
- `--button-primary`: `#3b82f6`
- `--text-button-primary`: `#ffffff`
- `--card-primary`: `#ffffff`
- `--text-card-primary`: `#252525`
- `--border-primary`: `#b3b3b37c`
- `--border-secondary`: `#3b82f634`
- `--text-secondary`: `#3b82f6`
- `--icon-text-primary`: `#3b82f6`
- `--hover-gradient`: `radial-gradient(50% 50% at 50% 100%, #3b82f649 0%, transparent 100%)`

### Dark Theme (`.dark` — Default Experience)
- `--background`: `#252525` (Page canvas: `dark:bg-[#0a0b0f]`, Navbar: `dark:bg-[#10121b]/20`)
- `--foreground`: `#fbfbfb`
- `--icon-primary`: `#3b82f6`
- `--color-primary`: `#ebebeb`
- `--color-secondary`: `#454545`
- `--button-primary`: `#3b82f6`
- `--text-button-primary`: `#fbfbfb`
- `--card-primary`: `#3b82f64d`
- `--text-card-primary`: `#fbfbfb`
- `--border-primary`: `#44444433` (`rgba(255, 255, 255, 0.08)` in dark cards)
- `--border-secondary`: `#3b82f64f`
- `--text-secondary`: `#3b82f6`
- `--icon-text-primary`: `#3b82f6`
- `--hover-gradient`: `radial-gradient(50% 50% at 50% 100%, #3b82f640 0%, transparent 100%)`

### Dynamic Accent Palette (Theme Switcher Module `63275`)
Users can switch the primary accent color across 8 presets:
- **Blue** (Default): `#3b82f6` (`rgba(37, 99, 235, 1)`)
- **Orange**: `#ea580c` (`rgba(150, 93, 29, 1)`)
- **Purple**: `#9333ea` (`rgba(147, 51, 234, 1)`)
- **Red**: `#ef4444` (`rgba(239, 68, 68, 1)`)
- **Green**: `#22c55e` (`rgba(34, 197, 94, 1)`)
- **Yellow**: `#eab308` (`rgba(234, 179, 8, 1)`)
- **Pink**: `#ec4899` (`rgba(236, 72, 153, 1)`)
- **Teal**: `#14b8a6` (`rgba(20, 184, 166, 1)`)

## 2. Typography
Extracted from `/_next/static/chunks/2hv0l4mdxxq65.css`:
- **Display / Headings (`.orbitron-font`)**: `"Orbitron", sans-serif` — used for all section titles (`h1`, `h2`, `h3`), metric counters, spec labels (`MEMORY`, `STORAGE`, `BANDWIDTH`, `CPU`), and primary CTA buttons (`Order Now`, `CLIENT SPACE`).
- **Body / UI (`--font-geist-sans` / `Quicksand`)**: `"Geist", "Quicksand", sans-serif` — used for descriptions, filter labels, navigation links, and table cells.
- **Monospace (`--font-geist-mono`)**: `"Geist Mono", monospace` — used for console shell output, IPv4/IPv6 addresses, and Ghidra/REA evidence hashes.

## 3. Signature Surface & Shape Patterns
- **Asymmetric Leaf Badges**: `inline-flex items-center gap-2 px-4 py-1.5 rounded-tl-2xl rounded-br-2xl mb-4 button-primary`
- **Corner-Notched Feature Icons**: `w-10 h-10 sm:w-12 sm:h-12 border-l border-b border-primary rounded-tr-lg flex items-center justify-center`
- **Hand-Drawn Brush Underline SVG**: Animated `motion.svg` (`viewBox="0 0 1418 125"`) positioned `absolute left-0 -bottom-2 w-full text-icon-text-primary` under highlighted title words.
- **Diagonal Corner Ribbon**: `absolute top-[10px] right-[-30px] w-[110px] rotate-45 button-primary text-white text-[9px] font-bold uppercase text-center py-[2px] shadow-md` inside a `72x72` overflow-hidden top-right container.
