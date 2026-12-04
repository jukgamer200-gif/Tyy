/** REXACLOUD asset generator — stage 2: banners, hero scenes, world map, logo. */
import sharp from "sharp";
import { mkdirSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PUB = join(ROOT, "public");
const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const linGrad = (id, stops, x1="0",y1="0",x2="0",y2="1") =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}"${a!==undefined?` stop-opacity="${a}"`:""}/>`).join("")}</linearGradient>`;
const radGrad = (id, stops, cx="50%", cy="50%", r="60%") =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}"${a!==undefined?` stop-opacity="${a}"`:""}/>`).join("")}</radialGradient>`;
const grid = (w,h,step,op) => {
  let s = "";
  for (let x=step; x<w; x+=step) s += `<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="#ffffff" stroke-opacity="${op}" stroke-width="1"/>`;
  for (let y=step; y<h; y+=step) s += `<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="#ffffff" stroke-opacity="${op}" stroke-width="1"/>`;
  return s;
};
async function emit(rel, s, format) {
  const out = join(PUB, rel);
  mkdirSync(dirname(out), { recursive: true });
  let img = sharp(Buffer.from(s), { density: 150 });
  img = format === "webp" ? img.webp({ quality: 86 }) : format === "jpg" ? img.jpeg({ quality: 86, mozjpeg: true }) : img.png({ compressionLevel: 9 });
  await img.toFile(out);
  console.log("wrote", rel);
}
const fmt = (p) => p.endsWith(".webp") ? "webp" : p.endsWith(".jpg") ? "jpg" : "png";

// ---------- banner scenes (1920x640) ----------
const banner = {
  "banners/minecraft-banners.webp": svg(1920, 640, `
    ${linGrad("sky", [["0","#0b3b66"],["0.45","#155e8a"],["0.72","#2f8f5b"],["1","#4caf50"]]) ? "" : ""}
    <defs>${linGrad("sky",[["0","#071e3d"],["0.4","#0e4d6e"],["0.72","#1e7a4f"],["1","#46a35a"]])}${radGrad("sun",[["0","#fff7d6"],["0.18","#ffe98a",0.9],["1","#ffe98a",0]],"72%","26%","55%")}</defs>
    <rect width="1920" height="640" fill="url(#sky)"/>
    <circle cx="1385" cy="165" r="330" fill="url(#sun)"/>
    <circle cx="1385" cy="165" r="58" fill="#fff3b0"/>
    ${[[120,330,420,120],[460,250,300,190],[680,340,520,110],[1150,300,340,160],[1440,360,480,140]].map(([x,y,w,h])=>`<path d="M${x} ${y+h} L${x+w*0.28} ${y+h*0.35} L${x+w*0.5} ${y+h*0.7} L${x+w*0.75} ${y} L${x+w} ${y+h} Z" fill="#0a2f23"/>`).join("")}
    ${[[0,430,1920,210,"#3d8b40"],[0,520,1920,120,"#795548"],[0,580,1920,60,"#5d4037"]].map(([x,y,w,h,c])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`).join("")}
    ${Array.from({length: 60}, (_,i) => { const x = (i*173)%1920; const y = 436 + ((i*97)%80); const s = 10 + (i%3)*8; return `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="#4caf50" opacity="0.8"/>`; }).join("")}
    ${[[260,300],[620,265],[1560,320],[900,290]].map(([x,y])=>`<g><rect x="${x}" y="${y}" width="26" height="70" fill="#4e342e"/><rect x="${x-34}" y="${y-58}" width="94" height="72" fill="#2e7d32"/><rect x="${x-16}" y="${y-76}" width="58" height="26" fill="#388e3c"/></g>`).join("")}
    <rect width="1920" height="640" fill="#000" opacity="0.18"/>
  `),
  "banners/cs2-banner.webp": svg(1920, 640, `
    <defs>${linGrad("cs",[["0","#0d0d0f"],["0.5","#1c1917"],["1","#431407"]])}${radGrad("csglow",[["0","#f97316",0.5],["1","#f97316",0]],"78%","55%","60%")}${linGrad("csline",[["0","#fb923c",0],["0.5","#fb923c",0.9],["1","#fb923c",0]],"0","0","1","0")}</defs>
    <rect width="1920" height="640" fill="url(#cs)"/>
    <rect width="1920" height="640" fill="url(#csglow)"/>
    ${grid(1920,640,96,0.05)}
    <circle cx="1498" cy="350" r="120" fill="none" stroke="#fdba74" stroke-width="10" stroke-opacity="0.9"/>
    <circle cx="1498" cy="350" r="16" fill="#fdba74"/>
    <path d="M1498 130v90M1498 480v90M1278 350h90M1628 350h90" stroke="#fdba74" stroke-width="10" stroke-linecap="round"/>
    <path d="M120 470 L620 250 L940 430" fill="none" stroke="url(#csline)" stroke-width="5" opacity="0.8"/>
    <path d="M120 520 L660 330 L950 470" fill="none" stroke="url(#csline)" stroke-width="3" opacity="0.5"/>
    <rect x="0" y="540" width="1920" height="100" fill="#0d0d0f" opacity="0.75"/>
  `),
  "banners/rust-banner-2.webp": svg(1920, 640, `
    <defs>${linGrad("ru",[["0","#180a0a"],["0.35","#450a0a"],["0.68","#b91c1c"],["0.86","#f97316"],["1","#fdba74"]])}${radGrad("rumin",[["0","#ffe9c7"],["0.25","#ffb65c",0.9],["1","#ffb65c",0]],"50%","88%","75%")}</defs>
    <rect width="1920" height="640" fill="url(#ru)"/>
    <rect width="1920" height="640" fill="url(#rumin)"/>
    <path d="M0 500 L300 380 L520 470 L760 330 L1010 480 L1250 360 L1520 470 L1760 400 L1920 460 L1920 640 L0 640 Z" fill="#160b0b"/>
    <path d="M0 560 L420 480 L860 560 L1210 470 L1920 560 L1920 640 L0 640 Z" fill="#0d0606"/>
    ${[[330,430,50],[1120,415,64],[1500,445,40]].map(([x,y,s])=>`<rect x="${x}" y="${y-s}" width="${s*0.24}" height="${s}" fill="#0d0606"/>`).join("")}
  `),
  "banners/ark-banners.webp": svg(1920, 640, `
    <defs>${linGrad("ak",[["0","#021d1b"],["0.4","#083f3c"],["0.75","#0f766e"],["1","#5eead4"]])}${radGrad("akmoon",[["0","#ecfeff"],["0.2","#99f6e4",0.9],["1","#99f6e4",0]],"24%","22%","55%")}</defs>
    <rect width="1920" height="640" fill="url(#ak)"/>
    <rect width="1920" height="640" fill="url(#akmoon)"/>
    <circle cx="461" cy="140" r="52" fill="#ecfeff" opacity="0.95"/>
    <path d="M0 480 L380 400 L640 470 L900 380 L1180 475 L1450 410 L1920 470 L1920 640 L0 640 Z" fill="#032726"/>
    ${[[240],[560],[760],[1330],[1650]].map(([x])=>`<g fill="#032726"><rect x="${x}" y="330" width="18" height="170"/><path d="M${x-70} 340 Q${x+9} 260 ${x+90} 340 L${x+45} 330 L${x+9} 250 L${x-25} 330 Z"/></g>`).join("")}
    <path d="M0 560 L1920 545 L1920 640 L0 640 Z" fill="#021412"/>
  `),
  "banners/valheim-banner.webp": svg(1920, 640, `
    <defs>${linGrad("vh",[["0","#0b0a1e"],["0.35","#1e1b4b"],["0.7","#4c1d95"],["0.9","#c2410c"],["1","#fdba74"]])}${radGrad("vhor",[["0","#fed7aa"],["0.3","#fb923c",0.75],["1","#fb923c",0]],"50%","96%","70%")}</defs>
    <rect width="1920" height="640" fill="url(#vh)"/>
    <rect width="1920" height="640" fill="url(#vhor)"/>
    ${[[300,120],[700,180],[1100,90],[1500,150],[450,300],[1300,280],[900,220]].map(([x,y])=>`<path d="M${x} ${y} q30 -18 60 0 q-30 18 -60 0z" fill="#a5f3fc" opacity="0.5"/>`).join("")}
    <path d="M0 470 L220 300 L380 440 L520 260 L700 450 L880 330 L1050 455 L1240 280 L1420 450 L1600 350 L1920 455 L1920 640 L0 640 Z" fill="#0f0d24"/>
    <path d="M0 545 L1920 530 L1920 640 L0 640 Z" fill="#080614"/>
    <circle cx="960" cy="600" r="120" fill="#fb923c" opacity="0.35"/>
  `),
  "banners/gmod-banner.webp": svg(1920, 640, `
    <defs>${linGrad("gm",[["0","#082f49"],["0.5","#0c4a6e"],["1","#0369a1"]])}${radGrad("gmglow",[["0","#38bdf8",0.45],["1","#38bdf8",0]],"26%","40%","60%")}</defs>
    <rect width="1920" height="640" fill="url(#gm)"/>
    <rect width="1920" height="640" fill="url(#gmglow)"/>
    ${grid(1920,640,80,0.06)}
    ${[[250,300,150,90,"#0ea5e9",0.28],[520,180,110,110,"#38bdf8",0.3],[700,380,180,70,"#0284c7",0.35],[1050,240,140,140,"#7dd3fc",0.25],[1420,160,90,90,"#38bdf8",0.3],[1560,400,220,80,"#0ea5e9",0.28]].map(([x,y,w,h,c,o])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${c}" opacity="${o}"/>`).join("")}
    <path d="M1760 120l26 60 64 4-48 42 14 62-56-34-56 34 14-62-48-42 64-4z" fill="#e0f2fe" opacity="0.85"/>
  `),
};

for (const [rel, s] of Object.entries(banner)) await emit(rel, s, fmt(rel));
console.log("stage 2 banners complete");
