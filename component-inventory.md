# Component Inventory — REXACLOUD (`https://nova.dezerx.com/vps` Replication)

## 1. Global Layout & Chrome Components
| Component | Reference Module ID | Key Visual & Structural Details |
| :--- | :--- | :--- |
| `PromoBanner` | `55672` (`3oza7hg50mepo.js`) | Full-width top bar (`var(--button-primary)`) with `%` icon, offer text, clickable `WELCOME` coupon pill triggering full-screen canvas confetti + spring confirmation modal, and dismiss `X` button. |
| `Navbar` | `55672` (`3oza7hg50mepo.js`) | Fixed glassmorphic bar (`bg-white/90 dark:bg-[#10121b]/20 backdrop-blur-xs border-b`). Logo on left, desktop nav items with bottom 2px scale-x hover indicator & radial `hover-gradient`, `Games` 620px 3-column banner mega-dropdown, `Legal` 300px card dropdown, Discord link, `ThemeToggle`, `LanguageSelector`, and `CLIENT SPACE` Orbitron button. |
| `FloatingCustomizer` | `16l22rcfh_m57.js` & `63275` | Bottom-left floating preferences trigger allowing instant switching of Accent Color (8 presets), Features Layout (`Bento` vs `Default`), and Locations Visual (`3D Globe` vs `World Map`). |
| `CurrencySelector` | `9542` (`0_f4_l4yqpvon.js`) | Pill dropdown (`rounded-3xl border border-primary px-4 py-2 backdrop-blur-sm`) supporting `USD ($)`, `EUR (€)`, `GBP (£)`, `CAD (C$)`, `AUD (A$)`, `JPY (¥)` with live exchange rate conversion. |
| `Footer` | `28129` (`0_f4_l4yqpvon.js`) | Includes `-mb-47` overlapping `DiscordBanner` (`rounded-3xl bg-blue-500 dark:bg-blue-700/80 p-8 md:p-12` with `/joinus.png` button and scattered Discord watermarks) + 4-column footer with brand bio, operational status pill, Quick Links, Contact Us, and Legal links. |

## 2. Page & Section Components
| Component | Reference Module ID | Key Visual & Structural Details |
| :--- | :--- | :--- |
| `VpsConfigurator` | `D` in `36rhyp0h-2r5e.js` | Hero backdrop (`/vps/vps-hero-2.webp`), `Cloud VPS` leaf badge, `VPS Hosting Solutions` with SVG brush underline, sticky `248px` sidebar (`Search`, `1. Location` with blurred SVG flags, `2. CPU Type`), and horizontal plan rows (`BVPS1`–`BVPS6`, `PVPS1`–`PVPS6`) with vertical dividers and `Order Now` button. |
| `OsSelection` | `21799` (`36rhyp0h-2r5e.js`) | 6-card flex/grid selector (`Ubuntu`, `Windows`, `Fedora`, `Debian`, `Kali Linux`, `Custom ISO`) with `80x80` OS logos and `hover-gradient` borders. |
| `PanelShowcase` | `66144` (`0_f4_l4yqpvon.js`) | 2-column showcase: left stack of 4 interactive cards (`Shell Access`, `Plugin Manager`, `Mod Manager`, `Analytics`) with bottom animated progress bar (`0% -> 100%` over 5s); right `AnimatePresence` preview frame swapping `/showcase/dark/*.png` and `/showcase/light/*.png`. |
| `FeaturesSection` | `79872` (`0_f4_l4yqpvon.js`) | Supports both **Bento** (`lg:grid-cols-6`) and **Default** (`md:grid-cols-4`) layouts. Bento includes Global Network card with `/world-map-2.png`, DDoS Protection card with animated SVG attack/clean area graph, 24/7 Support live chat bubbles, and Ryzen/Anycast checklist cards. |
| `LocationsSection` | `59682` (`0_f4_l4yqpvon.js`) | Supports interactive **3D WebGL Dotted Globe** (with glowing lat/lng markers and drag rotation) and **World Map** pin view with live ping telemetry. |
| `FaqSection` | `61428` (`0_f4_l4yqpvon.js`) | 2-column grid: sticky left `/minecraft-skins.png` 500px render (`hidden md:block`) + right 5-item animated accordion with rotating `Plus` icon. |
| `OrderCheckoutModal` | REXACLOUD Fullstack | Interactive modal/drawer & `/order` flow allowing OS selection, hostname configuration, billing cycle, coupon code (`WELCOME`), payment method (`Card`, `PayPal`, `Crypto`), and instant PostgreSQL server provisioning. |
