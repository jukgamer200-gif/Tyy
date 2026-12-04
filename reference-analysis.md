# Reference Analysis — `https://nova.dezerx.com/vps` (DezerNova Blueprint -> REXACLOUD)

## 1. Executive Summary
- **Primary Reference URL**: `https://nova.dezerx.com/vps`
- **REA Analysis Evidence ID**: `ev_3f673fe6ca5bcaa74baf630432e53449bab5d61b8d56b9c1b6b32747cdbf888b`
- **Ghidra 12.2 Native Agent Evidence ID**: `ev_3b98343fade5bd4db267c9c5cf7d3a3bb5ecf1faaf318573c77015bfb6018644`
- **Target Brand**: **REXACLOUD**
- **Reference Architecture**: Next.js App Router with Turbopack chunks, Framer Motion (`motion.div`, `AnimatePresence`), Tailwind CSS v4 custom utility bindings, Lucide & Hugeicons SVG primitives, and multi-currency/multi-language/theme providers.

## 2. Page-Level Section Ordering (`/vps` Primary Blueprint)
From module `11761` in `36rhyp0h-2r5e.js`, the exact root page container is:
```tsx
<div className="min-h-screen bg-gray-50 dark:bg-[#0a0b0f] transition-colors duration-300">
  <Navbar />           {/* Module 55672: Top Promo Banner + Fixed Glassmorphic Navbar */}
  <VpsHeroAndPlans />  {/* Module D in 36rhyp0h-2r5e.js: Hero Header + Sticky 248px Sidebar + Horizontal Plan Rows */}
  <OsSelection />      {/* Module 21799: 6-Card OS Grid (Ubuntu, Windows, Fedora, Debian, Kali, Custom ISO) */}
  <PanelShowcase />    {/* Module 66144: 4-Tab Auto-Advancing Progress Showcase */}
  <FeaturesSection />  {/* Module 79872: Bento Grid (Global Network, DDoS SVG Chart, Live Support Chat, Checklists) */}
  <LocationsSection /> {/* Module 59682: Interactive 3D WebGL Globe / World Map */}
  <FaqSection />       {/* Module 61428: Sticky Left 3D Character Render + Right Animated Accordion */}
  <Footer />           {/* Module 28129: Overlapping -mb-47 Discord 3xl Banner + 4-Column Footer */}
</div>
```

## 3. Route Inventory & Sibling Page Structures
1. **Homepage (`/`)** — Module `31713` (`00n6ge0l_rxuu.js`):
   - Hero section with cycling game/service background banners, 3D `rotateX` title word flipper (`Host your own [Service] Servers`), primary button + hand-drawn SVG arrow (`Get started for free!`), 2x2 glassmorphic feature cards (`Instant Setup`, `DDoS Protection`, `99.9% Uptime`, `24/7 Support`), and infinite scrolling partner marquee (`Hetzner`, `Intel`, `Pterodactyl`, `NeoProtect`, `Samsung`).
   - Simple Pricing Plans grid (`Choose Your Plan`) with CurrencySelector, top banner image cards (`rounded-3xl`), feature checkmarks, and `Order Now` / `View More` buttons.
   - Shared sections: `FeaturesSection`, `LocationsSection`, `PanelShowcase`, `FaqSection`, `Footer`.
2. **Cloud VPS (`/vps`) & VDS (`/vds`)** — Module `11761` (`36rhyp0h-2r5e.js`):
   - Background hero `/vps/vps-hero-2.webp` with dual vertical fade gradients.
   - Left sticky filter sidebar (`lg:w-[248px]`) with floating top-left badge headers (`Search`, `1. Location` with blurred SVG flag backdrops, `2. CPU Type` with Ryzen 7 / Ryzen 9 icons).
   - Right horizontal plan cards (`BVPS1`–`BVPS6`, `PVPS1`–`PVPS6`) with diagonal 45-degree `RECOMMENDED` ribbon, 4-column specification dividers (`MEMORY`, `STORAGE`, `BANDWIDTH`, `CPU`), converted currency price, and `Order Now` action.
3. **Dedicated & Bare Metal Servers (`/dedicated`)** — Module `3r1pf_o4marz5.js`:
   - Left sticky filter sidebar with `Search`, `Price Range` slider, `Memory (RAM)` slider, `CPU Type` pills, and `Location` pills.
   - 3-column responsive card grid (`grid-cols-1 md:grid-cols-2 xl:grid-cols-3`) with 56x56 CPU badge, 2x2 spec grid, feature list, `Available in` country flag pills, and `Order Now` button.
4. **Game & Minecraft Servers (`/games` & `/minecraft`)** — Module `3ez_q8jxzrrkc.js`:
   - Dynamic `--game-color` CSS variable per selected game (`Minecraft` `#4CAF50`, `Garry's Mod` `#0087F5`, `CS:GO / CS2` `#F39C12`, `Rust` `#CE422B`, `ARK` `#16A085`, `Valheim` `#E67E22`).
   - 4-step interactive configurator: `1. Plan Type`, `2. Location`, `3. Select Software`, `4. Choose Plan`.
5. **Web Hosting (`/webhosting`) & Discord Bot Hosting (`/discord`)** — Modules `412_k_jnghjx7.js` & `2e-a8869gnj-6.js`.
