/** REXACLOUD asset generator — stage 3: world map, logo, hero scenes, pricing art, ads. */
import sharp from "sharp";
import { mkdirSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PUB = join(ROOT, "public");
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const linGrad = (id, stops, x1="0",y1="0",x2="0",y2="1") => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}"${a!==undefined?` stop-opacity="${a}"`:""}/>`).join("")}</linearGradient>`;
const radGrad = (id, stops, cx="50%", cy="50%", r="60%") => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}"${a!==undefined?` stop-opacity="${a}"`:""}/>`).join("")}</radialGradient>`;
async function emit(rel, s, format) {
  const out = join(PUB, rel);
  mkdirSync(dirname(out), { recursive: true });
  let img = sharp(Buffer.from(s), { density: 150 });
  img = format === "webp" ? img.webp({ quality: 87 }) : format === "jpg" ? img.jpeg({ quality: 87, mozjpeg: true }) : img.png({ compressionLevel: 9 });
  await img.toFile(out);
  console.log("wrote", rel);
}
const fmt = (p) => p.endsWith(".webp") ? "webp" : p.endsWith(".jpg") ? "jpg" : "png";

// ---------- dotted world map (equirectangular, hand-encoded land mask) ----------
const MAP = [
"                  ####                    ######   ######## ###########    ",
"    ############  ####     ######## ##################################    ",
"  ####################### #############################################   ",
"  ####################################################################    ",
"    #################################################################     ",
"     #################### ##########################################      ",
"      ##################### ## ############### #####################      ",
"        #################   ######## ######## ##### ########  ###   ##    ",
"         ##############   ###### ###### ##### #### ##### ####              ",
"           #########    ######################### #### ####    ###        ",
"             #####      ########################## ### ####   ### ##      ",
"              ##         ######################### ## ########## ####     ",
"                          ######################### ###########           ",
"                           #######################  #####               ",
"                            ######################                        ",
"                            #######################                       ",
"                             #######################                      ",
"                              #####################                       ",
"                               ###################                        ",
"                                ###### ####### ###                        ",
"                                        #####                             ",
"                                #############  ###  ##                    ",
"                               ############## #######                     ",
"                                ############   ####                       ",
"                                 #########                                ",
"                                  #####                                   ",
];
const MAP_W = Math.max(...MAP.map(r => r.length));
const MAP_H = MAP.length;

const dots = (width, height, dotR, color, op) => {
  const cw = width / MAP_W, ch = height / MAP_H;
  let out = "";
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP[y].length; x++) {
      if (MAP[y][x] === "#") {
        out += `<circle cx="${x * cw + cw / 2}" cy="${y * ch + ch / 2}" r="${dotR}" fill="${color}" fill-opacity="${op}"/>`;
      }
    }
  }
  return out;
};

const worldMap = (w, h, dotR, color, op, bg) => svg(w, h, `
  ${bg ? `<rect width="${w}" height="${h}" fill="${bg}"/>` : ""}
  ${dots(w, h, dotR, color, op)}
`);

await emit("world-map-2.png", worldMap(1600, 800, 5.2, "#7dd3fc", 0.9, null), "png");
await emit("world-map.png", worldMap(1600, 800, 5.2, "#60a5fa", 0.9, null), "png");

// ---------- REXACLOUD logo mark (hexagon + bolt + wordmark) ----------
const logoMark = (size) => svg(size, size, `
  <defs>${linGrad("lg", [["0","#60a5fa"],["0.5","#3b82f6"],["1","#1d4ed8"]],"0","0","1","1")}${radGrad("lgb",[["0","#93c5fd",0.7],["1","#93c5fd",0]],"50%","42%")}</defs>
  <path d="M${size/2} ${size*0.03} L${size*0.92} ${size*0.27} L${size*0.92} ${size*0.70} L${size/2} ${size*0.97} L${size*0.08} ${size*0.70} L${size*0.08} ${size*0.27} Z" fill="url(#lg)" stroke="#93c5fd" stroke-opacity="0.55" stroke-width="${size*0.025}" stroke-linejoin="round"/>
  <path d="M${size/2} ${size*0.03} L${size*0.92} ${size*0.27} L${size*0.92} ${size*0.70} L${size/2} ${size*0.97} L${size*0.08} ${size*0.70} L${size*0.08} ${size*0.27} Z" fill="url(#lgb)"/>
  <path d="M${size*0.56} ${size*0.16} L${size*0.33} ${size*0.55} L${size*0.48} ${size*0.55} L${size*0.43} ${size*0.84} L${size*0.67} ${size*0.44} L${size*0.52} ${size*0.44} L${size*0.60} ${size*0.16} Z" fill="#f8fafc"/>
`);
await emit("meta/Logo.png", logoMark(512), "png");
console.log("logo + maps done");

// ---------- VPS hero backdrop (1920x820): server hall abstract ----------
await emit("vps/vps-hero-2.webp", svg(1920, 820, `
  <defs>${linGrad("hv",[["0","#05070d"],["0.42","#0b1220"],["0.75","#101b30"],["1","#0a0b0f"]])}${radGrad("hvg",[["0","#3b82f6",0.5],["1","#3b82f6",0]],"30%","58%","62%")}${radGrad("hvg2",[["0","#22d3ee",0.35],["1","#22d3ee",0]],"74%","30%","55%")}</defs>
  <rect width="1920" height="820" fill="url(#hv)"/>
  <rect width="1920" height="820" fill="url(#hvg)"/>
  <rect width="1920" height="820" fill="url(#hvg2)"/>
  ${Array.from({length: 26}, (_,i) => { const x = 60 + i*72; const h = 130 + ((i*67)%180); return `<g><rect x="${x}" y="${820-h-90}" width="46" height="${h}" rx="4" fill="#0d1526" stroke="#1e3a5f" stroke-opacity="0.9"/>${[0,1,2,3,4,5,6,7].map(r=>`<circle cx="${x+14}" cy="${820-h-58+r*20}" r="3.2" fill="${(i*7+r)%5===0?'#22d3ee':(i*7+r)%7===0?'#f43f5e':'#1d4ed8'}" opacity="${(i*7+r)%3===0?1:0.55}"/>`).join("")}</g>`; }).join("")}
  ${Array.from({length: 60}, (_,i) => { const x = (i*197)%1920; const y = (i*89)%300; return `<circle cx="${x}" cy="${y}" r="1.6" fill="#bfdbfe" opacity="0.5"/>`; }).join("")}
  <rect x="0" y="0" width="1920" height="130" fill="#05070d" opacity="0.75"/>
  <rect x="0" y="640" width="1920" height="180" fill="#05070d" opacity="0.8"/>
`), "webp");

// ---------- pricing card artwork (1200x800) ----------
const pricingArt = (id, top, bottom, accent, mark) => [
  `<defs>${linGrad(id, [["0", top], ["1", bottom]])}${radGrad(id+"g", [["0", accent, 0.5], ["1", accent, 0]], "78%", "25%", "70%")}</defs>
   <rect width="1200" height="800" fill="url(#${id})"/>
   <rect width="1200" height="800" fill="url(#${id}g)"/>
   ${mark}`,
];

await emit("vps.png", `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  ${pricingArt("vp","#05070d","#101b30","#3b82f6",
    `${Array.from({length: 9}, (_,i) => { const x = 90 + i*120; const h = 120 + ((i*53)%160); return `<g><rect x="${x}" y="${560-h}" width="70" height="${h}" rx="6" fill="#0d1526" stroke="#2563eb" stroke-opacity="0.7" stroke-width="1.5"/>${[0,1,2,3,4].map(r=>`<circle cx="${x+20}" cy="${560-h+22+r*26}" r="5" fill="#22d3ee" opacity="0.9"/><rect x="${x+34}" y="${560-h+17+r*26}" width="22" height="9" rx="2" fill="#1e40af"/>`).join("")}</g>`; }).join("")}
     <text x="80" y="130" font-family="Arial Black, sans-serif" font-weight="900" font-size="92" fill="#e5edff" opacity="0.95">KVM</text>
     <text x="80" y="205" font-family="Arial, sans-serif" font-weight="700" font-size="34" letter-spacing="10" fill="#60a5fa">CLOUD SERVERS</text>`)}
</svg>`, "png");

await emit("dedicated.webp", `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  ${pricingArt("dd","#0c0a09","#1c1917","#f59e0b",
    `<g transform="translate(600,390)">
      <rect x="-330" y="-150" width="660" height="300" rx="26" fill="#14100c" stroke="#b45309" stroke-width="3"/>
      <rect x="-330" y="-150" width="660" height="60" rx="26" fill="#1f1a15"/>
      ${[0,1,2,3].map(r=>`<rect x="-300" y="${-60 + r*62}" width="600" height="38" rx="8" fill="#1f1a15" stroke="#78350f" stroke-width="1.5"/><circle cx="-262" cy="${-41 + r*62}" r="7" fill="#f59e0b"/><rect x="-230" y="${-49 + r*62}" width="150" height="16" rx="3" fill="#292524"/><rect x="150" y="${-49 + r*62}" width="110" height="16" rx="3" fill="#292524"/>`).join("")}
     </g>
     <text x="80" y="110" font-family="Arial Black, sans-serif" font-weight="900" font-size="72" fill="#fde68a" opacity="0.95">BARE METAL</text>`)}
</svg>`, "webp");

await emit("games.jpg", `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  ${pricingArt("gm","#04140a","#0b2e1a","#22c55e",
    `<g stroke="#4ade80" stroke-opacity="0.85" stroke-width="10" stroke-linecap="round" fill="none">
      <path d="M330 430 h300 a70 70 0 0 0 68 -88 l-28 -92 a55 55 0 0 0 -53 -42 h-276 a55 55 0 0 0 -53 42 l-28 92 a70 70 0 0 0 70 88 z" transform="translate(90,-30)"/>
      <path d="M470 330v80M430 370h80" transform="translate(90,-30)"/>
      <circle cx="780" cy="352" r="12" transform="translate(90,-30)" fill="#4ade80" stroke="none"/>
      <circle cx="830" cy="392" r="12" transform="translate(90,-30)" fill="#4ade80" stroke="none"/>
     </g>
     <text x="80" y="120" font-family="Arial Black, sans-serif" font-weight="900" font-size="80" fill="#bbf7d0" opacity="0.95">GAME SERVERS</text>`)}
</svg>`, "jpg");

await emit("banners/webhosting.png", `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  ${pricingArt("wh","#0b0f1a","#111a2e","#818cf8",
    `<g transform="translate(600,420)" stroke="#a5b4fc" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="0" cy="0" r="150"/>
      <ellipse cx="0" cy="0" rx="70" ry="150"/>
      <path d="M-150 0h300M-131 -70h262M-131 70h262"/>
     </g>
     <text x="80" y="115" font-family="Arial Black, sans-serif" font-weight="900" font-size="76" fill="#e0e7ff" opacity="0.95">WEB HOSTING</text>`)}
</svg>`, "png");

await emit("banners/node.webp", `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  ${defs2("nd","#04140a","#0d3b23","#4ade80")}
  <rect width="1200" height="800" fill="url(#nd)"/>
  <rect width="1200" height="800" fill="url(#ndg)"/>
  <path d="M600 105l330 190v380l-330 190-330-190V295z" fill="none" stroke="#4ade80" stroke-width="16" stroke-opacity="0.85" stroke-linejoin="round"/>
  <text x="600" y="480" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-size="190" fill="#bbf7d0">JS</text>
  <text x="600" y="720" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="34" letter-spacing="6" fill="#4ade80">NODE.JS RUNTIME</text>
</svg>`, "webp");

function defs2(id, top, bottom, accent) {
  return `<defs>${linGrad(id, [["0", top],["1", bottom]])}${radGrad(id+"g", [["0", accent, 0.4], ["1", accent, 0]], "50%", "45%", "65%")}</defs>`;
}

// ---------- REXACLOUD VDS promo banner (replaces DezerX-branded art) ----------
await emit("banners/rexa-vds-banner.webp", `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  ${defs2("vds","#12081f","#2e1065","#a855f7")}
  <rect width="1200" height="800" fill="url(#vds)"/>
  <rect width="1200" height="800" fill="url(#vdsg)"/>
  ${Array.from({length: 7}, (_,i) => { const x = 130 + i*160; return `<g><rect x="${x}" y="470" width="95" height="150" rx="8" fill="#1e1033" stroke="#7c3aed" stroke-width="2.5"/>${[0,1,2].map(r=>`<rect x="${x+12}" y="${492+r*42}" width="70" height="20" rx="4" fill="#2e1065"/><circle cx="${x+24}" cy="${502+r*42}" r="4.5" fill="#c084fc"/>`).join("")}</g>`; }).join("")}
  <text x="80" y="140" font-family="Arial Black, sans-serif" font-weight="900" font-size="88" fill="#e9d5ff">VDS</text>
  <text x="80" y="205" font-family="Arial, sans-serif" font-weight="700" font-size="30" letter-spacing="8" fill="#c084fc">DEDICATED CORES</text>
</svg>`, "webp");

// ---------- joinus artwork ----------
await emit("joinus.png", `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="560" viewBox="0 0 1400 560">
  <defs>${linGrad("ju",[["0","#1e3a8a"],["0.5","#2563eb"],["1","#3b82f6"]],"0","0","1","0")}${radGrad("jug",[["0","#bfdbfe",0.5],["1","#bfdbfe",0]],"50%","40%")}</defs>
  <rect width="1400" height="560" fill="url(#ju)"/>
  <rect width="1400" height="560" fill="url(#jug)"/>
  ${Array.from({length: 42}, (_,i) => { const x = (i*331)%1400, y = (i*173)%560, r = 3 + (i%3)*2; return `<path d="M${x} ${y} l${r} ${r*2.2} ${r*2.2} ${-r} l${-r} ${-r*2.2} z" fill="#ffffff" opacity="${0.12 + (i%4)*0.07}"/>`; }).join("")}
  <rect x="500" y="215" width="400" height="130" rx="65" fill="#0a0b0f" opacity="0.35"/>
  <rect x="480" y="195" width="400" height="130" rx="65" fill="#f8fafc"/>
  <path d="M545 262 a38 26 0 0 1 62 -18 l6 5 6 -5 a38 26 0 0 1 52 34 a34 22 0 0 1 -46 17 l-22 -13 -22 13 a34 22 0 0 1 -36 -33z" fill="#2563eb" transform="translate(0,-4) scale(0.9) translate(60,30)"/>
  <text x="690" y="276" font-family="Arial Black, sans-serif" font-weight="900" font-size="52" fill="#1e3a8a">JOIN US</text>
</svg>`, "png");
console.log("stage 3 done");
