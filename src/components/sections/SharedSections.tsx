"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  Download,
  Zap,
  Plug,
  Archive,
  HeartPulse,
  Cpu,
  Shield,
  Settings,
  BarChart3,
  Cloud,
  ShieldCheck,
  Headset,
  Check,
  Plus,
  Activity,
  MapPin,
} from "lucide-react";
import {
  OS_OPTIONS,
  PANEL_SHOWCASE_CARDS,
  GLOBAL_DATACENTERS,
  FAQ_ITEMS,
} from "@/lib/rexacloud-data";
import { useRexa } from "@/components/providers/RexaProvider";
import { PanelShowcasePreview } from "@/components/sections/PanelShowcasePreview";
import { CountryFlagSvg } from "@/components/ui/CurrencySelector";

// ---------------------------------------------------------------------------
// 1. OS Selection Section (Reference Module 21799 in 36rhyp0h-2r5e.js)
// ---------------------------------------------------------------------------
export function OsSelectionSection() {
  const [selectedOs, setSelectedOs] = useState("ubuntu");

  return (
    <div className="bg-gray-50 dark:bg-[#0a0b0f] relative py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col justify-end items-center text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-tl-2xl rounded-br-2xl mb-4 border border-secondary bg-blue-500/5">
            <span className="icon-primary text-sm font-medium">Operating Systems</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-6 orbitron-font">
            Choose your <span className="icon-primary">OS</span>
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-300 max-w-2xl">
            Select from a wide range of popular operating systems. All images are pre-configured and ready to deploy instantly on your VPS or VDS.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7 }}
        >
          <div className="flex flex-wrap justify-center gap-6 sm:gap-8">
            {OS_OPTIONS.map((os, idx) => {
              const active = selectedOs === os.id;
              return (
                <motion.div
                  key={os.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.1 * idx }}
                  onClick={() => setSelectedOs(os.id)}
                  className={`group cursor-pointer p-6 rounded-xl border transition-all duration-300 w-36 sm:w-40 ${
                    active
                      ? "border-secondary hover-gradient shadow-md"
                      : "border-transparent hover:border-secondary hover:hover-gradient"
                  }`}
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="relative w-20 h-20 flex items-center justify-center">
                      {os.id === "custom" ? (
                        <Download className="w-12 h-12 icon-primary" />
                      ) : (
                        <Image
                          src={os.logo}
                          alt={`${os.name} logo`}
                          width={80}
                          height={80}
                          className="object-contain transition-transform duration-300 group-hover:scale-105"
                        />
                      )}
                    </div>
                    <h3 className="font-semibold text-gray-900 dark:text-white text-sm mt-4">
                      {os.name}
                    </h3>
                    <span className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                      {os.version}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 2. Panel Showcase Section (Reference Module 66144 in 0_f4_l4yqpvon.js)
// ---------------------------------------------------------------------------
export function PanelShowcaseSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);

  const iconMap = {
    Zap,
    Plug,
    Archive,
    HeartPulse,
  };

  useEffect(() => {
    const timer = setInterval(() => {
      progressRef.current += 2;
      if (progressRef.current >= 100) {
        progressRef.current = 0;
        setActiveIndex((prev) => (prev + 1) % PANEL_SHOWCASE_CARDS.length);
        setProgress(0);
      } else {
        setProgress(progressRef.current);
      }
    }, 100);
    return () => clearInterval(timer);
  }, []);

  const activeCard = PANEL_SHOWCASE_CARDS[activeIndex];

  return (
    <div className="bg-gray-50 dark:bg-[#0a0b0f] relative py-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
      <div className="absolute top-20 -left-32 w-64 h-64 blob-primary rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 -right-32 w-72 h-72 blob-primary rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-left mb-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 button-primary text-button-primary rounded-tl-2xl rounded-br-2xl mb-4">
            <span className="orbitron-font text-sm">Our Panel</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3 orbitron-font sm:mb-4">
            Experience Our <span className="icon-text-primary">Platform</span>
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Discover the powerful features that make our platform the perfect choice for your needs
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-4 lg:items-stretch">
          {/* Left 4 Interactive Progress Cards */}
          <div className="flex flex-col h-full">
            <div className="flex flex-col flex-1 gap-4">
              {PANEL_SHOWCASE_CARDS.map((card, idx) => {
                const Icon = iconMap[card.icon];
                const isSelected = idx === activeIndex;
                return (
                  <motion.div
                    key={card.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.1 * idx }}
                    onClick={() => {
                      setActiveIndex(idx);
                      progressRef.current = 0;
                      setProgress(0);
                    }}
                    className={`relative cursor-pointer transition-all duration-300 backdrop-blur-sm border rounded-md flex-1 overflow-hidden ${
                      isSelected
                        ? "hover-gradient border-secondary"
                        : "border-primary hover:border-secondary bg-transparent"
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1 p-4 sm:p-6">
                        <h3 className="text-base sm:text-lg font-semibold mb-1 sm:mb-2 text-gray-900 dark:text-white orbitron-font">
                          {card.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                          {card.description}
                        </p>
                      </div>
                      <div className="bg-white dark:bg-white/[0.03] w-10 h-10 sm:w-12 sm:h-12 border-l border-b border-primary rounded-tr-md flex items-center justify-center flex-shrink-0">
                        <Icon className="w-5 h-5 sm:w-6 sm:h-6 icon-text-primary" />
                      </div>
                    </div>

                    {isSelected && (
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/5">
                        <motion.div
                          className="h-full rounded-full button-primary"
                          initial={{ width: "0%" }}
                          animate={{ width: `${progress}%` }}
                          transition={{ duration: 0.1, ease: "linear" }}
                        />
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Right Screenshot Preview Card */}
          <div className="relative flex h-full">
            <div className="relative w-full bg-white dark:bg-white/[0.02] backdrop-blur-sm border border-primary rounded-md overflow-hidden flex flex-col h-full">
              <div className="flex-1 pb-0">
                <div className="relative w-full h-full min-h-[240px] sm:min-h-[320px] md:min-h-[410px] rounded-t-lg overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeCard.id}
                      initial={{ opacity: 0, scale: 1.06 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.45 }}
                      className="absolute inset-0"
                    >
                      <PanelShowcasePreview activeId={activeCard.id} />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
              <div className="p-4 sm:p-6 border-t border-primary">
                <h3 className="text-gray-900 dark:text-white text-lg sm:text-xl font-semibold mb-1.5 orbitron-font">
                  {activeCard.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm">
                  {activeCard.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface CornerIconBoxProps {
  icon: React.ComponentType<{ className?: string }>;
}

function CornerIconBox({ icon: Icon }: CornerIconBoxProps) {
  return (
    <div className="w-10 h-10 sm:w-12 sm:h-12 border-l border-b border-primary rounded-tr-lg flex items-center justify-center flex-shrink-0">
      <Icon className="w-5 h-5 sm:w-6 sm:h-6 icon-primary" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. Features Section — Bento & Default (Reference Module 79872)
// ---------------------------------------------------------------------------
export function FeaturesSection() {
  const { featuresDesign } = useRexa();

  const defaultFeatures = [
    {
      icon: Cpu,
      title: "High Performance",
      description: "Powered by latest generation AMD Ryzen 9 9950X & EPYC processors",
    },
    {
      icon: Zap,
      title: "Low Latency",
      description: "Optimized Anycast BGP network infrastructure for minimal lag and delay",
    },
    {
      icon: Shield,
      title: "Advanced Security",
      description:
        "Our system is protected by advanced, multi-layered security protocols designed to detect, isolate, and neutralize threats in real time — ensuring your data remains safe around the clock",
    },
    {
      icon: HeartPulse,
      title: "Auto Recovery",
      description: "Automatic server recovery and daily offsite NVMe backup systems",
    },
    {
      icon: Settings,
      title: "Full Control",
      description: "Complete server control panel with KVM root and Pterodactyl options",
    },
    {
      icon: BarChart3,
      title: "Resource Scaling",
      description: "Dynamic resource allocation based on server demands without downtime",
    },
    {
      icon: Cloud,
      title: "Global Network",
      description: "Worldwide Tier-4 server locations for optimal global connectivity",
    },
  ];

  const cardSurface =
    "bg-white/20 dark:bg-white/5 backdrop-blur-sm border border-primary rounded-md hover:border-secondary hover:hover-gradient group transition-all duration-300 relative overflow-hidden";

  return (
    <div className="bg-gray-50 dark:bg-[#0a0b0f] relative py-12 px-4 sm:px-6 lg:px-8 overflow-hidden">
      <div className="absolute top-20 -left-32 w-64 h-64 blob-primary rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-40 -right-32 w-72 h-72 blob-primary rounded-full blur-3xl pointer-events-none" />

      <div className="relative pt-8 z-10 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-left mb-14"
        >
          <div className="inline-flex items-center gap-2 button-primary text-button-primary px-4 py-2 rounded-tl-2xl rounded-br-2xl mb-4">
            <span className="text-sm font-medium">We Won&apos;t Disappoint</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4 orbitron-font">
            Advanced <span className="icon-text-primary">Features</span>
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Everything you need for professional game server and cloud VPS hosting
          </p>
        </motion.div>

        {featuresDesign === "bento" ? (
          <div className="grid grid-cols-1 lg:grid-cols-6 gap-3 sm:gap-4">
            {/* Bento 1: Global Network Card (col-span-4) */}
            <div className={`${cardSurface} lg:col-span-4 flex flex-col justify-between min-h-[260px]`}>
              <div className="flex justify-between items-start">
                <div className="flex-1 px-4 pt-4 sm:pt-6 sm:px-6 pb-2 relative z-10">
                  <h3 className="text-base sm:text-lg font-semibold orbitron-font text-gray-900 dark:text-white mb-1 sm:mb-2 group-hover:text-icon-text-primary transition-colors">
                    Global Network
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm max-w-[70%] sm:max-w-[60%]">
                    Worldwide server locations for optimal connectivity and sub-10ms regional routing
                  </p>
                </div>
                <CornerIconBox icon={Cloud} />
              </div>

              <div className="relative z-10 grid grid-cols-3 gap-3 sm:gap-4 px-4 sm:px-6 py-2 sm:py-3 max-w-[65%] sm:max-w-[52%]">
                {[
                  { value: "6+", label: "Locations" },
                  { value: "3", label: "Continents" },
                  { value: "99.9%", label: "Uptime" },
                ].map((stat) => (
                  <div key={stat.label}>
                    <p className="orbitron-font font-bold text-xl sm:text-2xl lg:text-3xl text-gray-900 dark:text-white group-hover:text-icon-text-primary transition-colors">
                      {stat.value}
                    </p>
                    <p className="text-gray-600 dark:text-gray-400 text-[10px] sm:text-xs">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="relative z-10 flex flex-wrap gap-2 px-4 sm:px-6 pb-4 sm:pb-6 pt-1 max-w-[75%] sm:max-w-[65%]">
                {[
                  { name: "Amsterdam", code: "NL" },
                  { name: "Frankfurt", code: "DE" },
                  { name: "Dallas", code: "US" },
                  { name: "Singapore", code: "SG" },
                ].map((loc) => (
                  <div
                    key={loc.name}
                    className="flex items-center gap-1.5 rounded-full pl-2 pr-2.5 py-1 border border-primary bg-white/40 dark:bg-white/5"
                  >
                    <CountryFlagSvg code={loc.code} className="w-5 h-3.5 rounded-[2px]" />
                    <span className="text-[11px] sm:text-xs text-gray-700 dark:text-gray-300">
                      {loc.name}
                    </span>
                  </div>
                ))}
              </div>

              <div className="absolute inset-y-0 -right-20 sm:-right-28 w-[75%] sm:w-[65%] flex items-center pointer-events-none select-none opacity-35">
                <div className="relative w-full aspect-[916/451]">
                  <Image
                    src="/world-map-2.png"
                    alt="World map with server locations"
                    fill
                    sizes="500px"
                    className="object-contain object-right"
                  />
                </div>
              </div>
            </div>

            {/* Bento 2: Real-Time DDoS Protection SVG Chart Card (col-span-2) */}
            <div className={`${cardSurface} lg:col-span-2 flex flex-col justify-between`}>
              <div className="flex justify-between items-start">
                <div className="flex-1 px-4 pt-4 sm:px-6 pb-0">
                  <h3 className="text-base sm:text-lg font-semibold orbitron-font text-gray-900 dark:text-white mb-1 sm:mb-2 group-hover:text-icon-text-primary transition-colors">
                    DDoS Protection
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm">
                    Enterprise-grade mitigation absorbs attacks in real time while your players stay connected
                  </p>
                </div>
                <CornerIconBox icon={ShieldCheck} />
              </div>

              <div className="flex-1 flex flex-col justify-end p-4 sm:p-6 pt-4">
                <svg
                  viewBox="0 0 200 90"
                  preserveAspectRatio="none"
                  className="w-full h-28"
                  role="img"
                  aria-label="Attack traffic vs Clean traffic"
                >
                  <defs>
                    <linearGradient id="ddos-attack-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ef4444" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="ddos-clean-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0,80 L18,76 C34,72 44,34 58,20 C68,10 76,12 86,30 C98,52 114,72 136,79 L200,82 L200,90 L0,90 Z"
                    fill="url(#ddos-attack-fill)"
                  />
                  <path
                    d="M0,80 L18,76 C34,72 44,34 58,20 C68,10 76,12 86,30 C98,52 114,72 136,79 L200,82"
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="2"
                  />
                  <path
                    d="M0,78 C40,76 70,79 110,77 C150,75 175,78 200,76 L200,90 L0,90 Z"
                    fill="url(#ddos-clean-fill)"
                  />
                  <path
                    d="M0,78 C40,76 70,79 110,77 C150,75 175,78 200,76"
                    fill="none"
                    stroke="#0ea5e9"
                    strokeWidth="2"
                  />
                </svg>
                <div className="flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400 mt-2">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-red-500" />
                    Attack traffic (Scrubbed)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-sky-500" />
                    Clean traffic
                  </span>
                </div>
              </div>
            </div>

            {/* Bento 3: 24/7 Live Support Chat Card (col-span-2) */}
            <div className={`${cardSurface} lg:col-span-2 flex flex-col justify-between`}>
              <div className="flex justify-between items-start">
                <div className="flex-1 px-4 pt-4 sm:px-6 pb-0">
                  <h3 className="text-base sm:text-lg font-semibold orbitron-font text-gray-900 dark:text-white mb-1 sm:mb-2 group-hover:text-icon-text-primary transition-colors">
                    24/7 Support
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm">
                    Real humans on live chat, day and night
                  </p>
                  <div className="inline-flex items-center gap-1.5 mt-2 text-[11px] text-emerald-500 font-medium">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Support is online
                  </div>
                </div>
                <CornerIconBox icon={Headset} />
              </div>

              <div className="flex flex-col gap-2 p-4 sm:p-6 pt-3 text-xs">
                <div className="self-start max-w-[85%] rounded-2xl rounded-tl-sm px-3 py-2 bg-gray-200/80 dark:bg-white/10 text-gray-800 dark:text-gray-200">
                  Hey, my server is lagging badly, can you take a look?
                </div>
                <div
                  className="self-end max-w-[85%] rounded-2xl rounded-tr-sm px-3 py-2 text-white"
                  style={{ backgroundColor: "var(--icon-primary)" }}
                >
                  On it! I found a CPU spike and moved you to a faster Ryzen 9 node.
                </div>
                <div className="self-start max-w-[85%] rounded-2xl rounded-tl-sm px-3 py-2 bg-gray-200/80 dark:bg-white/10 text-gray-800 dark:text-gray-200">
                  That was fast, everything runs perfectly now. Thanks!
                </div>
              </div>
            </div>

            {/* Bento 4 & 5: High Performance + Low Latency Checklists (col-span-4) */}
            <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className={`${cardSurface} flex flex-col`}>
                <div className="flex justify-between items-start">
                  <div className="flex-1 px-4 pt-4 sm:px-6 pb-0">
                    <h3 className="text-base sm:text-lg font-semibold orbitron-font text-gray-900 dark:text-white mb-1 sm:mb-2 group-hover:text-icon-text-primary transition-colors">
                      High Performance
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm">
                      Powered by latest generation processors for performance
                    </p>
                  </div>
                  <CornerIconBox icon={Cpu} />
                </div>
                <div className="flex-1 flex flex-col gap-3 px-4 sm:px-6 pb-5 pt-5">
                  <ul className="space-y-2">
                    {[
                      "Enterprise-grade AMD Ryzen 9 9950X & EPYC CPUs",
                      "Gen5 NVMe SSD storage for instant read/write",
                      "DDR5 ECC RAM for maximum stability",
                      "Optimized for large modpacks, KVM & containers",
                    ].map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 icon-primary flex-shrink-0" />
                        <span className="text-xs text-gray-600 dark:text-gray-400">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className={`${cardSurface} flex flex-col`}>
                <div className="flex justify-between items-start">
                  <div className="flex-1 px-4 pt-4 sm:px-6 pb-0">
                    <h3 className="text-base sm:text-lg font-semibold orbitron-font text-gray-900 dark:text-white mb-1 sm:mb-2 group-hover:text-icon-text-primary transition-colors">
                      Low Latency
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm">
                      Optimized network infrastructure for minimal lag and delay
                    </p>
                  </div>
                  <CornerIconBox icon={Zap} />
                </div>
                <div className="flex-1 flex flex-col gap-3 px-4 sm:px-6 pb-5 pt-5">
                  <ul className="space-y-2">
                    {[
                      "Anycast network routing worldwide",
                      "Sub-10ms response within region",
                      "BGP-optimized peering with major Tier-1 ISPs",
                      "Real-time eBPF traffic shaping during attacks",
                    ].map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 icon-primary flex-shrink-0" />
                        <span className="text-xs text-gray-600 dark:text-gray-400">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Default 4-Column Feature Grid */
          <div className="flex flex-col gap-3 sm:gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              {defaultFeatures.slice(0, 3).map((feat, idx) => (
                <div
                  key={feat.title}
                  className={`${
                    idx === 2
                      ? "hover-gradient border-secondary col-span-1 md:col-span-2"
                      : cardSurface
                  } backdrop-blur-sm border rounded-md group transition-all duration-300 relative`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1 p-4 sm:p-6">
                      <h3 className="text-base sm:text-lg font-semibold orbitron-font text-gray-900 dark:text-white mb-1 sm:mb-2 group-hover:text-icon-text-primary transition-colors">
                        {feat.title}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm">
                        {feat.description}
                      </p>
                    </div>
                    <CornerIconBox icon={feat.icon} />
                  </div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {defaultFeatures.slice(3, 7).map((feat) => (
                <div key={feat.title} className={cardSurface}>
                  <div className="flex justify-between items-start">
                    <div className="flex-1 p-4 sm:p-6">
                      <h3 className="text-base sm:text-lg font-semibold orbitron-font text-gray-900 dark:text-white mb-1 sm:mb-2 group-hover:text-icon-text-primary transition-colors">
                        {feat.title}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm">
                        {feat.description}
                      </p>
                    </div>
                    <CornerIconBox icon={feat.icon} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 4. Global Locations Section — Interactive 3D Globe & Map (Module 59682)
// ---------------------------------------------------------------------------
function InteractiveDottedGlobe({
  selectedDcId,
  onSelectDc,
}: {
  selectedDcId: string;
  onSelectDc: (id: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { accentColor, theme } = useRexa();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let phi = 0.4;
    let isDragging = false;
    let lastX = 0;
    let rafId = 0;

    // Generate Fibonacci sphere points
    const numPoints = 1100;
    const spherePoints: Array<{ lat: number; lon: number }> = [];
    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    for (let i = 0; i < numPoints; i++) {
      const theta = (2 * Math.PI * i) / goldenRatio;
      const phiAngle = Math.acos(1 - (2 * (i + 0.5)) / numPoints);
      spherePoints.push({
        lat: Math.PI / 2 - phiAngle,
        lon: theta,
      });
    }

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      phi += dx * 0.008;
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const render = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (canvas.width !== width * 2 || canvas.height !== height * 2) {
        canvas.width = width * 2;
        canvas.height = height * 2;
      }
      ctx.save();
      ctx.scale(2, 2);
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.41;

      if (!isDragging) {
        phi += 0.004;
      }

      // Outer atmospheric glow
      const grad = ctx.createRadialGradient(cx, cy, radius * 0.6, cx, cy, radius * 1.22);
      grad.addColorStop(0, theme === "dark" ? "rgba(30, 58, 138, 0.25)" : "rgba(59, 130, 246, 0.12)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.22, 0, Math.PI * 2);
      ctx.fill();

      // Core sphere background
      ctx.fillStyle = theme === "dark" ? "#0d1322" : "#eef4ff";
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = accentColor.hex + "44";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Draw Fibonacci points
      for (const pt of spherePoints) {
        const lon = pt.lon + phi;
        const x3d = Math.cos(pt.lat) * Math.sin(lon);
        const y3d = Math.sin(pt.lat);
        const z3d = Math.cos(pt.lat) * Math.cos(lon);
        if (z3d > 0) {
          const sx = cx + x3d * radius;
          const sy = cy - y3d * radius;
          const alpha = 0.15 + z3d * 0.55;
          ctx.fillStyle =
            theme === "dark"
              ? `rgba(148, 163, 184, ${alpha.toFixed(2)})`
              : `rgba(71, 85, 105, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, 1.35 * z3d + 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw Datacenter Markers
      GLOBAL_DATACENTERS.forEach((dc) => {
        const latRad = (dc.coords[0] * Math.PI) / 180;
        const lonRad = (dc.coords[1] * Math.PI) / 180 + phi;
        const x3d = Math.cos(latRad) * Math.sin(lonRad);
        const y3d = Math.sin(latRad);
        const z3d = Math.cos(latRad) * Math.cos(lonRad);
        if (z3d > -0.1) {
          const sx = cx + x3d * radius;
          const sy = cy - y3d * radius;
          const isSelected = dc.id === selectedDcId;

          // Pulse ring
          ctx.beginPath();
          ctx.arc(sx, sy, isSelected ? 11 : 7, 0, Math.PI * 2);
          ctx.fillStyle = accentColor.hex + "33";
          ctx.fill();

          // Solid marker dot
          ctx.beginPath();
          ctx.arc(sx, sy, isSelected ? 5 : 3.5, 0, Math.PI * 2);
          ctx.fillStyle = isSelected ? "#22c55e" : accentColor.hex;
          ctx.fill();

          // Label
          ctx.font = "600 10px sans-serif";
          ctx.fillStyle = theme === "dark" ? "#ffffff" : "#0f172a";
          ctx.fillText(dc.city, sx + 8, sy + 3);
        }
      });

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [accentColor.hex, selectedDcId, theme]);

  return (
    <div className="relative w-full flex flex-col items-center">
      <canvas
        ref={canvasRef}
        onClick={() => {
          const idx = GLOBAL_DATACENTERS.findIndex((d) => d.id === selectedDcId);
          const next = GLOBAL_DATACENTERS[(idx + 1) % GLOBAL_DATACENTERS.length];
          onSelectDc(next.id);
        }}
        className="w-full max-w-[440px] h-[340px] sm:h-[400px] cursor-grab active:cursor-grabbing"
      />
    </div>
  );
}

export function LocationsSection() {
  const { locationsVisual, setLocationsVisual } = useRexa();
  const [selectedDcId, setSelectedDcId] = useState(GLOBAL_DATACENTERS[2].id);
  const selectedDc =
    GLOBAL_DATACENTERS.find((d) => d.id === selectedDcId) || GLOBAL_DATACENTERS[0];

  return (
    <div className="bg-gray-50 dark:bg-[#0a0b0f] relative py-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 button-primary text-button-primary px-4 py-2 rounded-tl-2xl rounded-br-2xl mb-4">
              <span className="text-sm font-medium">Global Infrastructure</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3 orbitron-font">
              Global <span className="icon-text-primary">Locations</span>
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-300 max-w-2xl">
              Strategically positioned servers worldwide for optimal performance and minimal latency
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-primary p-1 bg-white/40 dark:bg-white/[0.03] self-start">
            {(["globe", "map"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setLocationsVisual(mode)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold uppercase orbitron-font transition-all cursor-pointer ${
                  locationsVisual === mode
                    ? "button-primary text-button-primary"
                    : "text-gray-600 dark:text-gray-400"
                }`}
              >
                {mode === "globe" ? "3D Globe" : "World Map"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Datacenter Selector Cards */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {GLOBAL_DATACENTERS.map((dc) => {
              const active = dc.id === selectedDcId;
              return (
                <button
                  key={dc.id}
                  type="button"
                  onClick={() => setSelectedDcId(dc.id)}
                  className={`text-left p-4 rounded-2xl border transition-all duration-300 cursor-pointer ${
                    active
                      ? "border-secondary hover-gradient shadow-md"
                      : "border-primary bg-white/20 dark:bg-white/[0.02] hover:border-secondary"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Image
                        src={dc.flag}
                        alt={dc.country}
                        width={24}
                        height={16}
                        className="rounded-sm object-cover w-6 h-4"
                      />
                      <span className="font-bold text-sm text-gray-900 dark:text-white">
                        {dc.city}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-500 font-semibold">
                      <Activity className="w-3 h-3" />
                      {dc.pingMs}ms
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                    {dc.cpus}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[10px] text-gray-400">
                    <span>DDoS: {dc.ddosTbps}</span>
                    <span className="icon-text-primary font-semibold">{dc.capacityGbps} Gbps</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: 3D Globe or World Map */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center">
            {locationsVisual === "globe" ? (
              <InteractiveDottedGlobe
                selectedDcId={selectedDcId}
                onSelectDc={setSelectedDcId}
              />
            ) : (
              <div className="relative w-full aspect-[16/9] rounded-2xl border border-primary bg-white/20 dark:bg-white/[0.02] p-4 overflow-hidden flex items-center justify-center">
                <Image
                  src="/world-map.png"
                  alt="RexaCloud Global World Map"
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-contain opacity-65 p-4"
                />
                {GLOBAL_DATACENTERS.map((dc) => (
                  <button
                    key={dc.id}
                    type="button"
                    onClick={() => setSelectedDcId(dc.id)}
                    style={{ left: dc.mapX, top: dc.mapY }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
                  >
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded-full ${
                        dc.id === selectedDcId ? "bg-emerald-500 scale-125" : "button-primary"
                      } shadow-lg transition-transform`}
                    >
                      <MapPin className="w-2.5 h-2.5 text-white" />
                    </span>
                    <span className="mt-1 block px-2 py-0.5 rounded bg-black/80 text-white text-[10px] whitespace-nowrap">
                      {dc.city} ({dc.pingMs}ms)
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* Selected Datacenter Live Telemetry Strip */}
            <div className="w-full mt-4 p-4 rounded-2xl border border-secondary hover-gradient flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Image
                  src={selectedDc.flag}
                  alt={selectedDc.country}
                  width={32}
                  height={22}
                  className="rounded object-cover w-8 h-5"
                />
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white orbitron-font">
                    {selectedDc.city}, {selectedDc.country}
                  </h4>
                  <p className="text-xs text-gray-600 dark:text-gray-300">
                    Hardware: {selectedDc.cpus}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-6 text-xs">
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase">Latency</span>
                  <span className="font-mono font-bold text-emerald-500">
                    {selectedDc.pingMs} ms
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase">Mitigation</span>
                  <span className="font-mono font-bold icon-text-primary">
                    {selectedDc.ddosTbps}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase">Backbone</span>
                  <span className="font-mono font-bold text-gray-900 dark:text-white">
                    {selectedDc.capacityGbps} Gbps
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 5. FAQ Section — Sticky Left Minecraft Render + Accordion (Module 61428)
// ---------------------------------------------------------------------------
export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="bg-gray-50 dark:bg-[#0a0b0f] relative py-20 px-4 sm:px-6 lg:px-8">
      <div className="absolute top-20 -left-32 w-64 h-64 blob-primary rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-start">
          {/* Left Sticky 3D Character Render (Reference Module 61428) */}
          <div className="hidden md:block">
            <div className="sticky top-24">
              <motion.div
                initial={{ opacity: 0, x: -40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7 }}
              >
                <div className="relative h-[340px] md:h-[480px] w-full">
                  <Image
                    src="/minecraft-skins.png"
                    alt="RexaCloud Gaming Characters"
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="rounded-lg object-contain"
                  />
                </div>
              </motion.div>
            </div>
          </div>

          {/* Right FAQ Accordion */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="mb-8"
            >
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4 orbitron-font">
                Frequently Asked{" "}
                <span className="icon-text-primary relative">
                  Questions
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 1729 149"
                    className="absolute left-0 -bottom-2 w-full text-icon-text-primary"
                  >
                    <path
                      d="M1689.89 26.59a4479.17 4479.17 0 0 0-89.64-7.41C1354.1.45 1106.56-5.76 859.92 5.93c-227.31-4.25-454.79 8.96-681.36 27.95C121.94 38.9 65.1 40.2 8.38 42.12c-16.57 2.86-5.23 26.39 5.6 14.46 160.76-1.27 331.82-27.38 620.54-34.8A4574.9 4574.9 0 0 0 498.9 36.57C376.43 52.24 253.01 65.21 132.88 94.51c-36.16 8.94-71.67 20.31-106.69 32.95-7.14 4.4-27.74 3.63-24.98 15.62 1.99 7.15 13.63 4.93 18.04 2.59 143.67-54.58 297.49-70.64 448.88-90.24 129.01-16.82 258.61-28.01 388.46-34.27 285.32 6.07 570.13 38.15 848.22 100.65 3.84 1.09 8.24-1.32 9.23-5.24 1.44-4.23-2.09-8.89-5.92-9.84-177.5-42.9-360.13-73.44-543.29-89.56 175.5 2.59 351.38 9.21 525.06 21.42 4.77.31 9.48-3.83 9.18-8.84-.34-4.43-4.63-7.79-9.18-8.21Z"
                      fill="currentColor"
                    />
                  </svg>
                </span>
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Find answers to common questions about our game server and cloud VPS hosting services
              </p>
            </motion.div>

            <div className="space-y-3">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <motion.div
                    key={item.question}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: 0.08 * idx }}
                    className={`rounded-xl border transition-all duration-300 overflow-hidden ${
                      isOpen
                        ? "border-secondary hover-gradient"
                        : "border-primary bg-white/20 dark:bg-white/[0.03] hover:border-secondary"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      className="w-full p-5 text-left flex items-center justify-between gap-4 cursor-pointer"
                    >
                      <span className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">
                        {item.question}
                      </span>
                      <motion.div
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        transition={{ duration: 0.2 }}
                        className="flex-shrink-0"
                      >
                        <Plus className="w-5 h-5 icon-primary" />
                      </motion.div>
                    </button>
                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                        >
                          <div className="px-5 pb-5 text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed border-t border-primary/50 pt-3">
                            {item.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
