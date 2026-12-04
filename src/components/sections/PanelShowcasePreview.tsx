"use client";

import React from "react";
import {
  Terminal,
  FolderGit2,
  Package,
  BarChart3,
  CheckCircle2,
  Download,
  Search,
  Cpu,
  MemoryStick,
  Wifi,
  ChevronRight,
} from "lucide-react";

/**
 * Original RexaCloud Panel mock previews.
 * Rendered as pure JSX (not screenshots) so they stay crisp at any size,
 * follow the active theme, and contain zero third-party artwork.
 */

function ChromeFrame({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="absolute inset-0 flex flex-col bg-[#0d1017] text-slate-100">
      {/* Window chrome */}
      <div className="flex items-center gap-2 px-4 h-10 border-b border-white/10 bg-black/40 flex-shrink-0">
        <span className="w-3 h-3 rounded-full bg-[#ff5f57]" />
        <span className="w-3 h-3 rounded-full bg-[#febc2e]" />
        <span className="w-3 h-3 rounded-full bg-[#28c840]" />
        <span className="ml-3 text-[11px] font-mono text-slate-400 tracking-wide">
          panel.rexacloud.io — {title}
        </span>
        <span className="ml-auto flex items-center gap-1.5 text-[10px] font-mono text-emerald-400">
          <Wifi className="w-3 h-3" /> 12ms
        </span>
      </div>
      <div className="flex-1 min-h-0">{children}</div>
    </div>
  );
}

function ShellPreview() {
  const lines: Array<[string, string]> = [
    ["$", "rexacloud node status --wide"],
    ["#", "node-fr-01  state=RUNNING  cpu=14%  mem=38%  ddos=4196pps mitigated"],
    ["#", "node-us-02  state=RUNNING  cpu=22%  mem=51%  ddos=1204pps mitigated"],
    ["$", "rexacloud power restart node-fr-01"],
    ["✓", "restart signal accepted by hypervisor (job #88412)"],
    ["$", "tail -f /var/log/xdp-mitigator.log"],
    ["#", "[xdp] SYN flood absorbed 2.41Mpps → drop 99.2% | clean 4.1Gbps"],
  ];
  return (
    <ChromeFrame title="Shell — node-fr-01">
      <div className="h-full font-mono text-[11px] sm:text-[12px] leading-6 p-4 overflow-hidden bg-[#0a0d14]">
        {lines.map(([pfx, text], i) => (
          <div key={i} className="flex gap-2 whitespace-nowrap">
            <span
              className={
                pfx === "$"
                  ? "text-emerald-400"
                  : pfx === "✓"
                    ? "text-cyan-300"
                    : "text-slate-500"
              }
            >
              {pfx}
            </span>
            <span className={pfx === "#" ? "text-slate-400" : "text-slate-100"}>
              {text}
            </span>
          </div>
        ))}
        <div className="flex gap-2 items-center mt-1">
          <span className="text-emerald-400">$</span>
          <span className="w-2 h-4 bg-emerald-400/90 animate-pulse" />
        </div>
      </div>
    </ChromeFrame>
  );
}

const PLUGINS = [
  { name: "CoreProtect", tag: "Logging", size: "2.4 MB", hot: true },
  { name: "LuckPerms", tag: "Permissions", size: "1.9 MB", hot: true },
  { name: "WorldEdit", tag: "Building", size: "4.1 MB", hot: false },
  { name: "ViaVersion", tag: "Compatibility", size: "1.1 MB", hot: false },
  { name: "DiscordSRV", tag: "Chat Bridge", size: "3.3 MB", hot: true },
];

function PluginPreview() {
  return (
    <ChromeFrame title="Plugin Manager">
      <div className="h-full bg-[#0d1017] p-4 flex flex-col gap-3">
        <div className="flex items-center gap-2 px-3 h-9 rounded-lg bg-white/5 border border-white/10 text-slate-400 text-[11px] flex-shrink-0">
          <Search className="w-3.5 h-3.5" />
          Search 4,218 verified plugins…
          <span className="ml-auto font-mono text-[9px] text-emerald-400 border border-emerald-400/30 rounded px-1.5 py-0.5">SAFE-SCAN PASS</span>
        </div>
        <div className="flex-1 min-h-0 flex flex-col gap-2 overflow-hidden">
          {PLUGINS.map((p) => (
            <div
              key={p.name}
              className="flex items-center gap-3 rounded-xl border border-white/8 bg-white/[0.04] px-3 py-2"
            >
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-[11px] font-bold">
                {p.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-[12px] font-semibold text-slate-100 flex items-center gap-2">
                  {p.name}
                  {p.hot && (
                    <span className="text-[8px] uppercase tracking-wider text-amber-400 border border-amber-400/30 rounded px-1">Popular</span>
                  )}
                </div>
                <div className="text-[10px] text-slate-500">
                  {p.tag} · {p.size}
                </div>
              </div>
              <button className="ml-auto flex items-center gap-1 text-[10px] font-semibold text-cyan-300 border border-cyan-400/30 rounded-md px-2 py-1.5">
                <Download className="w-3 h-3" /> Install
              </button>
            </div>
          ))}
        </div>
      </div>
    </ChromeFrame>
  );
}

const MODS = [
  { name: "Sodium", meta: "Client · 0.6.13", ok: true },
  { name: "Fabric API", meta: "Library · 0.110", ok: true },
  { name: "Lithium", meta: "Server · 0.12.1", ok: false },
  { name: "FerriteCore", meta: "Server · 7.0.3", ok: true },
  { name: "Iris Shaders", meta: "Client · 1.8", ok: false },
  { name: "EntityCulling", meta: "Client · 1.10", ok: true },
];

function ModPreview() {
  return (
    <ChromeFrame title="Mod Manager — Modpack: Aether Realm 4.2">
      <div className="h-full bg-[#0d1017] p-4 flex gap-3">
        <div className="w-32 flex-shrink-0 hidden sm:flex flex-col gap-1.5 text-[10px] text-slate-400">
          {["All Mods (214)", "Client (96)", "Server (84)", "Libraries (34)"].map((c, i) => (
            <div
              key={c}
              className={`px-2.5 py-1.5 rounded-md border ${
                i === 0
                  ? "border-cyan-400/40 text-cyan-300 bg-cyan-400/10"
                  : "border-white/8 bg-white/[0.03]"
              }`}
            >
              {c}
            </div>
          ))}
        </div>
        <div className="flex-1 min-h-0 flex flex-col gap-2 overflow-hidden">
          {MODS.map((m) => (
            <div
              key={m.name}
              className="flex items-center gap-2.5 rounded-lg border border-white/8 bg-white/[0.04] px-3 py-2"
            >
              <Package className="w-4 h-4 text-violet-300 flex-shrink-0" />
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-slate-100">{m.name}</div>
                <div className="text-[9px] text-slate-500">{m.meta}</div>
              </div>
              {m.ok ? (
                <CheckCircle2 className="ml-auto w-4 h-4 text-emerald-400" />
              ) : (
                <span className="ml-auto text-[8px] font-bold uppercase text-amber-400 border border-amber-400/40 rounded px-1.5 py-0.5">
                  Update
                </span>
              )}
            </div>
          ))}
          <div className="mt-auto flex items-center gap-2 text-[9px] text-slate-500 border border-white/8 rounded-lg px-3 py-2 flex-shrink-0">
            <FolderGit2 className="w-3.5 h-3.5 text-slate-400" />
            Pack synced · 214 mods · 41 conflicts auto-resolved
            <ChevronRight className="w-3 h-3 ml-auto" />
          </div>
        </div>
      </div>
    </ChromeFrame>
  );
}

function AnalyticsPreview() {
  const bars = [34, 58, 41, 72, 66, 90, 78, 96, 84, 62, 74, 88];
  return (
    <ChromeFrame title="Analytics — last 12h">
      <div className="h-full bg-[#0d1017] p-4 flex flex-col gap-3 font-mono">
        <div className="grid grid-cols-3 gap-2 flex-shrink-0">
          {[
            { label: "TPS", value: "19.8", icon: Cpu },
            { label: "RAM", value: "62%", icon: MemoryStick },
            { label: "PLAYERS", value: "148", icon: BarChart3 },
          ].map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="rounded-xl border border-white/8 bg-white/[0.04] px-3 py-2"
            >
              <div className="flex items-center gap-1.5 text-[9px] text-slate-500">
                <Icon className="w-3 h-3" /> {label}
              </div>
              <div className="text-lg font-bold text-slate-100">{value}</div>
            </div>
          ))}
        </div>
        <div className="flex-1 min-h-0 rounded-xl border border-white/8 bg-white/[0.03] p-3 flex flex-col">
          <div className="text-[9px] text-slate-500 mb-2 flex items-center justify-between">
            <span>TICK LATENCY (ms) · MINUTE</span>
            <span className="text-emerald-400">-18% vs yesterday</span>
          </div>
          <div className="flex-1 flex items-end gap-1.5 min-h-0">
            {bars.map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-t-sm bg-gradient-to-t from-cyan-500/70 to-blue-400/80"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>
      </div>
    </ChromeFrame>
  );
}

export function PanelShowcasePreview({ activeId }: { activeId: number }) {
  switch (activeId) {
    case 1:
      return <ShellPreview />;
    case 2:
      return <PluginPreview />;
    case 3:
      return <ModPreview />;
    default:
      return <AnalyticsPreview />;
  }
}
