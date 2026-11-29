/**
 * REXACLOUD original asset generator.
 * All artwork is authored in code (SVG) and rasterized with sharp.
 * No third-party/branded assets are copied. Output goes to /public.
 * Run: node scripts/generate-assets.mjs
 */
import sharp from "sharp";
import { mkdirSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PUB = join(ROOT, "public");

const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;

const defs = (inner) => `<defs>${inner}</defs>`;
const linGrad = (id, stops, x1 = "0", y1 = "0", x2 = "1", y2 = "1") =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ""}/>`).join("")}</linearGradient>`;
const radGrad = (id, stops, cx = "50%", cy = "50%", r = "50%") =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ""}/>`).join("")}</radialGradient>`;

async function emit(relPath, svgString, format) {
  const out = join(PUB, relPath);
  mkdirSync(dirname(out), { recursive: true });
  let img = sharp(Buffer.from(svgString), { density: 300 });
  switch (format) {
    case "webp":
      img = img.webp({ quality: 88 });
      break;
    case "jpg":
      img = img.jpeg({ quality: 88, mozjpeg: true });
      break;
    default:
      img = img.png({ compressionLevel: 9 });
  }
  await img.toFile(out);
  console.log("wrote", relPath);
}

// ---------------------------------------------------------------- flags
const FLAGS = {
  "flags/usa.png": svg(120, 80, `
    <rect width="120" height="80" fill="#b22234"/>
    ${Array.from({ length: 7 }, (_, i) => `<rect y="${(i * 80) / 13 + 80 / 13}" width="120" height="${80 / 13}" fill="#fff"/>`).join("")}
    <rect width="48" height="${(80 / 13) * 7}" fill="#3c3b6e"/>
    ${Array.from({ length: 4 }, (_, r) =>
      Array.from({ length: 5 }, (_, c) =>
        `<circle cx="${5.5 + c * 9.5}" cy="${6 + r * 9.3}" r="1.7" fill="#fff"/>`
      ).join("")
    ).join("")}
    ${Array.from({ length: 3 }, (_, r) =>
      Array.from({ length: 4 }, (_, c) =>
        `<circle cx="${10.2 + c * 9.5}" cy="${10.6 + r * 9.3}" r="1.7" fill="#fff"/>`
      ).join("")
    ).join("")}
  `),
  "flags/germany.png": svg(120, 80, `
    <rect width="120" height="26.7" fill="#151515"/>
    <rect y="26.7" width="120" height="26.7" fill="#dd0000"/>
    <rect y="53.4" width="120" height="26.6" fill="#ffce00"/>
  `),
  "flags/singapore.png": svg(120, 80, `
    <rect width="120" height="40" fill="#ef3340"/>
    <rect y="40" width="120" height="40" fill="#fff"/>
    <circle cx="26" cy="20" r="13" fill="#fff"/>
    <circle cx="30.5" cy="20" r="11" fill="#ef3340"/>
    ${[0, 72, 144, 216, 288].map((a) => {
      const rad = ((a - 90) * Math.PI) / 180;
      return `<circle cx="${23 + 7.2 * Math.cos(rad)}" cy="${20 + 7.2 * Math.sin(rad)}" r="1.5" fill="#fff"/>`;
    }).join("")}
  `),
  "flags/france.png": svg(120, 80, `
    <rect width="40" height="80" fill="#0055a4"/>
    <rect x="40" width="40" height="80" fill="#fff"/>
    <rect x="80" width="40" height="80" fill="#ef4135"/>
  `),
  "flags/japanese.png": svg(120, 80, `
    <rect width="120" height="80" fill="#fff"/>
    <circle cx="60" cy="40" r="18" fill="#bc002d"/>
  `),
};

// ---------------------------------------------------------------- cpu chips
const chip = (label, sub, hueA, hueB) =>
  svg(256, 256, `
    ${defs(
      linGrad("body", [["0", hueA], ["0.5", hueB], ["1", hueA]]) +
      linGrad("plate", [["0", "#3a3f4d"], ["0.5", "#141922"], ["1", "#2b303c"]]) +
      radGrad("glow", [["0", hueB, 0.55], ["1", hueB, 0]])
    )}
    <rect x="18" y="18" width="220" height="220" rx="26" fill="url(#body)"/>
    ${Array.from({ length: 9 }, (_, i) => `<rect x="${44 + i * 19}" y="4" width="9" height="18" rx="2" fill="#9aa3b2"/><rect x="${44 + i * 19}" y="234" width="9" height="18" rx="2" fill="#9aa3b2"/><rect x="4" y="${44 + i * 19}" width="18" height="9" rx="2" fill="#9aa3b2"/><rect x="234" y="${44 + i * 19}" width="18" height="9" rx="2" fill="#9aa3b2"/>`).join("")}
    <rect x="46" y="46" width="164" height="164" rx="16" fill="url(#plate)" stroke="#4b5261" stroke-width="2"/>
    <circle cx="128" cy="128" r="92" fill="url(#glow)"/>
    <text x="128" y="126" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="56" fill="#e8ecf4">${label}</text>
    <text x="128" y="158" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="16" letter-spacing="3" fill="#8f98ab">${sub}</text>
  `);

const CPUS = {
  "cpu/ryzen7.png": chip("R7", "RYZEN", "#7c2d12", "#f97316"),
  "cpu/ryzen9.png": chip("R9", "RYZEN", "#1e3a8a", "#3b82f6"),
  "icons/inteli7.png": chip("i7", "CORE", "#0f4c81", "#38bdf8"),
};

// ---------------------------------------------------------------- OS glyph tiles (generic, original)
const osTile = (bgA, bgB, mark) =>
  svg(256, 256, `
    ${defs(linGrad("os", [["0", bgA], ["1", bgB]]))}
    <rect x="8" y="8" width="240" height="240" rx="40" fill="url(#os)"/>
    <rect x="8" y="8" width="240" height="120" rx="40" fill="#ffffff" opacity="0.08"/>
    ${mark}
  `);

const OS = {
  "os/ubuntu.png": osTile("#c2410c", "#f97316",
    `<circle cx="128" cy="128" r="62" fill="none" stroke="#fff" stroke-width="16"/><circle cx="128" cy="66" r="13" fill="#fff"/><circle cx="74" cy="159" r="13" fill="#fff"/><circle cx="182" cy="159" r="13" fill="#fff"/>`),
  "os/windows.png": osTile("#075985", "#0ea5e9",
    `<g fill="#fff"><rect x="56" y="64" width="66" height="56" rx="4"/><rect x="134" y="64" width="66" height="56" rx="4"/><rect x="56" y="132" width="66" height="56" rx="4"/><rect x="134" y="132" width="66" height="56" rx="4"/></g>`),
  "os/fedora.png": osTile("#1e3a8a", "#3b82f6",
    `<path d="M84 158c-18 0-30-12-30-30s14-32 34-32c26 0 34 22 34 44 0 22 12 32 28 32" fill="none" stroke="#fff" stroke-width="17" stroke-linecap="round"/><circle cx="185" cy="99" r="10" fill="#fff"/>`),
  "os/debian.png": osTile("#7f1d1d", "#ef4444",
    `<path d="M158 62c-46 4-78 40-76 84 2 38 32 58 66 58 34 0 56-20 56-46 0-22-16-36-38-36-18 0-30 11-30 26 0 14 10 22 22 22" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round"/>`),
  "os/kali.png": osTile("#111827", "#374151",
    `<path d="M128 40l26 62 64-30-30 66 62 24-70 16 24 64-76-42-58 48 12-72-66-26 62-44-16-68 76 36z" fill="#fff" opacity="0.95"/>`),
  "os/download.png": osTile("#0f766e", "#14b8a6",
    `<path d="M128 56v88" stroke="#fff" stroke-width="18" stroke-linecap="round"/><path d="M84 128l44 44 44-44" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/><path d="M64 200h128" stroke="#fff" stroke-width="14" stroke-linecap="round"/>`),
};

// ---------------------------------------------------------------- game icons (generic original glyphs)
const gameTile = (bgA, bgB, mark, glow) =>
  svg(512, 512, `
    ${defs(linGrad("g", [["0", bgA], ["1", bgB]]) + radGrad("gl", [["0", glow ?? bgB, 0.6], ["1", glow ?? bgB, 0]]))}
    <rect width="512" height="512" fill="url(#g)"/>
    <circle cx="256" cy="256" r="230" fill="url(#gl)"/>
    <rect x="0" y="368" width="512" height="144" fill="#000" opacity="0.25"/>
    ${mark}
  `);

// minecraft-style block built from a pixel bitmap
const px = (rows, size) => {
  const cell = size / rows[0].length;
  return rows.map((row, y) =>
    [...row].map((ch, x) =>
      ch === "." ? "" : `<rect x="${x * cell}" y="${y * cell}" width="${cell + 0.5}" height="${cell + 0.5}" fill="${ch === "g" ? "#4caf50" : ch === "d" ? "#3d8b40" : ch === "t" ? "#795548" : ch === "T" ? "#5d4037" : ch === "l" ? "#8bc34a" : "#000"}"/>`
    ).join("")
  ).join("");
};
const mcBlock = px([
  "llllllllllllll",
  "lggllgglllgllg",
  "ggggggdggggggg",
  "gdgggtgggdgggg",
  "ggggtttggggdgg",
  "dggttgttgggtgd",
  "ggttttttgtgggg",
  "tttTtTtttTtttt",
  "TtTtttTtTtttTt",
  "ttTttTtTttTtTt",
  "tTtTttTtTttTtt",
  "TtTttTtTtTttTt",
  "tTtTttTtTttTtt",
  "TtTttTtTtTttTt",
], 400);

const GAMES_ICONS = {
  "icons/minecraft-icon.webp": gameTile("#1b5e20", "#43a047",
    `<g transform="translate(56,52)">${mcBlock}</g>`, "#69f0ae"),
  "icons/gmod-icon.webp": gameTile("#0c4a6e", "#0284c7",
    `<path d="M150 330V182c0-50 34-82 84-82h16v88h-8c-24 0-36 14-36 44v98z" fill="#fff"/><text x="256" y="440" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-size="72" fill="#fff">GARRY'S</text>`, "#38bdf8"),
  "icons/cs2-icon.webp": gameTile("#431407", "#c2410c",
    `<circle cx="256" cy="212" r="96" fill="none" stroke="#fff" stroke-width="26"/><circle cx="256" cy="212" r="14" fill="#fff"/><path d="M256 64v76M256 284v76M108 212h76M328 212h76" stroke="#fff" stroke-width="26" stroke-linecap="round"/>`, "#fb923c"),
  "icons/rust-icon.webp": gameTile("#450a0a", "#b91c1c",
    `<path d="M256 88l52 108 118 10-90 76 30 114-110-64-110 64 30-114-90-76 118-10z" fill="#fff" opacity="0.96"/><text x="256" y="290" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-size="88" fill="#b91c1c">R</text>`, "#f87171"),
  "icons/ark-icon.webp": gameTile("#042f2e", "#0f766e",
    `<path d="M256 70l150 320h-88l-62-150-62 150h-88z" fill="#fff"/><path d="M256 210l42 96h-84z" fill="#0f766e"/>`, "#2dd4bf"),
  "icons/valheim-icon.webp": gameTile("#431407", "#9a3412",
    `<path d="M96 330L200 130l66 130 60-200 96 270z" fill="#fff" opacity="0.96"/><path d="M150 330h212l-40-84-66 44-66-44z" fill="#9a3412"/>`, "#fdba74"),
  "icons/nodejs.png": gameTile("#052e16", "#15803d",
    `<path d="M256 62l166 96v192l-166 96-166-96V158z" fill="none" stroke="#fff" stroke-width="24" stroke-linejoin="round"/><text x="256" y="292" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-size="128" fill="#fff">JS</text>`, "#4ade80"),
};

// ---------------------------------------------------------------- partner wordmarks (white, transparent)
const wordmark = (text, font = "Arial Black, Arial, sans-serif", size = 84, weight = 900, spacing = 2) =>
  svg(384, 128, `<text x="192" y="88" text-anchor="middle" font-family="${font}" font-weight="${weight}" font-size="${size}" letter-spacing="${spacing}" fill="#e5e7eb">${text}</text>`);

const PARTNERS = {
  "advertisement/hetzner.png": wordmark("HETZNER", "Arial Black, sans-serif", 64, 900, 6),
  "advertisement/intel.png": wordmark("intel", "Georgia, serif", 96, 400, -2),
  "advertisement/pterodactyl.png": wordmark("PTERODACTYL", "Arial, sans-serif", 44, 700, 4),
  "advertisement/neoprotect.png": wordmark("NEOPROTECT", "Verdana, sans-serif", 44, 700, 2),
  "advertisement/samsung.png": wordmark("SAMSUNG", "Arial, sans-serif", 66, 700, 1),
};

const allSvg = { ...FLAGS, ...CPUS, ...OS, ...GAMES_ICONS, ...PARTNERS };
const fmt = (p) => p.endsWith(".webp") ? "webp" : p.endsWith(".jpg") ? "jpg" : "png";

for (const [rel, s] of Object.entries(allSvg)) {
  await emit(rel, s, fmt(rel));
}
console.log("stage 1 complete:", Object.keys(allSvg).length, "assets");
