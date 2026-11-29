"use client";

import React, { useState, Suspense } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Cpu, HardDrive, Shield, MemoryStick, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  PanelShowcaseSection,
  FeaturesSection,
  LocationsSection,
  FaqSection,
} from "@/components/sections/SharedSections";
import { GAMES_CONFIG } from "@/lib/rexacloud-data";
import { useRexa } from "@/components/providers/RexaProvider";
import { CurrencySelector } from "@/components/ui/CurrencySelector";

export function GameConfiguratorContent({ defaultGameId = "minecraft" }: { defaultGameId?: string }) {
  const searchParams = useSearchParams();
  const queryGame = searchParams.get("game");
  const initialGame =
    GAMES_CONFIG.games.find((g) => g.id === queryGame)?.id || defaultGameId;

  const { convertPrice, openOrderModal } = useRexa();
  const [selectedPlanType, setSelectedPlanType] = useState<"budget" | "premium">("premium");
  const [selectedLocId, setSelectedLocId] = useState("germany");
  const [selectedGameId, setSelectedGameId] = useState(initialGame);

  const activeGame =
    GAMES_CONFIG.games.find((g) => g.id === selectedGameId) || GAMES_CONFIG.games[0];
  const plans = activeGame.plans[selectedPlanType] || activeGame.plans.budget;
  const activeLocation =
    GAMES_CONFIG.locations.find((l) => l.id === selectedLocId) || GAMES_CONFIG.locations[0];

  return (
    <div
      className="bg-gray-50 dark:bg-[#0a0b0f] relative pt-32 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden"
      style={{ "--game-color": activeGame.primaryColor } as React.CSSProperties}
    >
      {/* Dynamic Game Banner Background */}
      <div className="absolute inset-0 pointer-events-none">
        <Image
          src={activeGame.banner}
          alt={activeGame.name}
          fill
          sizes="100vw"
          className="object-cover object-center opacity-15"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-gray-50 via-gray-50/60 to-gray-50 dark:from-[#0a0b0f] dark:via-[#0a0b0f]/75 dark:to-[#0a0b0f]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header (Reference Module 3ez_q8jxzrrkc.js) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-left mb-8"
        >
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-4">
            <div className="flex-1">
              <div
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-tl-xl rounded-br-xl mb-4"
                style={{
                  backgroundColor: `${activeGame.primaryColor}22`,
                  color: activeGame.primaryColor,
                }}
              >
                <span className="text-sm font-semibold">Game Servers</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4 orbitron-font">
                Choose your{" "}
                <span style={{ color: activeGame.primaryColor }}>Game Server</span>
              </h1>
              <p className="text-sm sm:text-base text-gray-600 max-w-3xl dark:text-gray-300">
                Select from our wide range of optimized game servers. Each server is configured for maximum performance on AMD Ryzen 9 9950X nodes and comes with 4.0 Tbps DDoS protection.
              </p>
            </div>
            <CurrencySelector className="w-full sm:w-64 mt-4 sm:mt-0" />
          </div>
        </motion.div>

        {/* Step 1: Plan Type & Step 2: Location */}
        <div className="flex flex-col lg:flex-row gap-6 justify-start items-start mb-6">
          <div>
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              1. Plan Type
            </h3>
            <div className="flex flex-wrap gap-2">
              {GAMES_CONFIG.planTypes.map((pt) => {
                const active = selectedPlanType === pt.id;
                return (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => setSelectedPlanType(pt.id)}
                    style={
                      active
                        ? {
                            borderColor: activeGame.primaryColor,
                            color: activeGame.primaryColor,
                            backgroundColor: `${activeGame.primaryColor}1a`,
                          }
                        : undefined
                    }
                    className={`flex items-center gap-3 px-5 py-2.5 rounded-tl-xl rounded-br-xl font-medium transition-all duration-300 backdrop-blur-sm border cursor-pointer ${
                      active
                        ? ""
                        : "bg-white/20 dark:bg-gray-800/20 border-primary text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    <Image
                      src={pt.image}
                      alt={pt.name}
                      width={28}
                      height={28}
                      className="rounded-md object-contain"
                    />
                    <span className="text-sm font-semibold">{pt.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              2. Location
            </h3>
            <div className="flex flex-wrap gap-2">
              {GAMES_CONFIG.locations.map((loc) => {
                const active = selectedLocId === loc.id;
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => setSelectedLocId(loc.id)}
                    style={
                      active
                        ? {
                            borderColor: activeGame.primaryColor,
                            color: activeGame.primaryColor,
                            backgroundColor: `${activeGame.primaryColor}1a`,
                          }
                        : undefined
                    }
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-tl-xl rounded-br-xl font-medium transition-all duration-300 backdrop-blur-sm border cursor-pointer ${
                      active
                        ? ""
                        : "bg-white/20 dark:bg-gray-800/20 border-primary text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    <Image
                      src={loc.flag}
                      alt={loc.name}
                      width={22}
                      height={22}
                      className="rounded-full object-cover w-5 h-5"
                    />
                    <span className="text-sm font-medium">{loc.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Step 3: Select Software */}
        <div className="mb-8">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            3. Select Software
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {GAMES_CONFIG.games.map((g) => {
              const active = g.id === selectedGameId;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setSelectedGameId(g.id)}
                  style={
                    active
                      ? {
                          borderColor: g.primaryColor,
                          color: g.primaryColor,
                          backgroundColor: `${g.primaryColor}18`,
                        }
                      : undefined
                  }
                  className={`relative w-full group rounded-tl-xl rounded-br-xl transition-all duration-300 p-3.5 text-left backdrop-blur-sm border cursor-pointer ${
                    active
                      ? ""
                      : "bg-white/20 dark:bg-gray-800/10 border-primary text-gray-700 dark:text-gray-300 hover:border-secondary"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="relative w-10 h-10 rounded-lg flex-shrink-0 overflow-hidden">
                      <Image
                        src={g.icon}
                        alt={g.name}
                        fill
                        sizes="40px"
                        className="object-cover rounded-md"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-sm truncate orbitron-font">
                          {g.name}
                        </h4>
                        {g.featured && (
                          <span
                            className="px-2 py-0.5 text-[10px] font-bold rounded-tl-lg rounded-br-lg text-white"
                            style={{ backgroundColor: g.primaryColor }}
                          >
                            Featured
                          </span>
                        )}
                      </div>
                      <p className="text-xs opacity-80 line-clamp-2 mt-0.5">
                        {g.description}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 4: Choose Plan (4-Column Grid) */}
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
          4. Choose Plan
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {plans.map((plan, idx) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08 * idx }}
              style={
                plan.recommended
                  ? {
                      borderColor: `${activeGame.primaryColor}55`,
                      backgroundImage: `radial-gradient(50% 50% at 50% 100%, ${activeGame.primaryColor}33 0%, transparent 100%)`,
                    }
                  : undefined
              }
              className="relative overflow-hidden rounded-xl bg-white/20 dark:bg-white/[0.02] backdrop-blur-sm border border-primary transition-all duration-300"
            >
              {plan.recommended && (
                <div className="absolute top-0 right-0 z-20 h-[104px] w-[104px] overflow-hidden pointer-events-none">
                  <span
                    className="absolute top-[20px] right-[-34px] w-[150px] rotate-45 text-white text-[10px] font-bold uppercase tracking-wider text-center py-1 shadow-md"
                    style={{ backgroundColor: activeGame.primaryColor }}
                  >
                    Recommended
                  </span>
                </div>
              )}

              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="relative w-10 h-10 rounded-md overflow-hidden flex-shrink-0">
                    <Image
                      src={activeGame.icon}
                      alt={activeGame.name}
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white leading-tight truncate orbitron-font">
                      {plan.name}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {activeGame.name}
                    </p>
                  </div>
                </div>

                <div className="flex items-baseline gap-1 mb-5">
                  <span
                    className="text-3xl font-bold orbitron-font"
                    style={{ color: activeGame.primaryColor }}
                  >
                    {convertPrice(plan.price)}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400 text-sm">/mo</span>
                  <span className="ml-1 text-xs text-gray-400 dark:text-gray-500">
                    Excl. VAT
                  </span>
                </div>

                <div className="space-y-2.5 mb-6 text-sm">
                  <div className="flex items-center gap-3">
                    <MemoryStick
                      className="w-4 h-4 flex-shrink-0"
                      style={{ color: activeGame.primaryColor }}
                    />
                    <span className="text-gray-600 dark:text-gray-300">
                      {plan.ram} DDR5 RAM
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Cpu
                      className="w-4 h-4 flex-shrink-0"
                      style={{ color: activeGame.primaryColor }}
                    />
                    <span className="text-gray-600 dark:text-gray-300">
                      {plan.cpu} CPU
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <HardDrive
                      className="w-4 h-4 flex-shrink-0"
                      style={{ color: activeGame.primaryColor }}
                    />
                    <span className="text-gray-600 dark:text-gray-300">
                      {plan.storage}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Shield
                      className="w-4 h-4 flex-shrink-0"
                      style={{ color: activeGame.primaryColor }}
                    />
                    <span className="text-gray-600 dark:text-gray-300">
                      DDoS Protection Included
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    openOrderModal({
                      planCode: plan.id,
                      planName: `${plan.name} (${activeGame.name})`,
                      category: activeGame.id === "minecraft" ? "minecraft" : "game",
                      priceNum: plan.price,
                      location: activeLocation.name,
                      cpu: plan.cpu,
                      ram: plan.ram,
                      storage: plan.storage,
                      bandwidth: "Unmetered + Game DDoS Shield",
                      osOrSoftware: `${activeGame.name} (Pterodactyl Panel)`,
                    })
                  }
                  style={{ backgroundColor: activeGame.primaryColor }}
                  className="orbitron-font w-full text-white py-3 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <span>Order Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function GamesPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0b0f] transition-colors duration-300">
      <Navbar />
      <Suspense fallback={<div className="pt-40 text-center">Loading Game Configurator...</div>}>
        <GameConfiguratorContent defaultGameId="minecraft" />
      </Suspense>
      <PanelShowcaseSection />
      <FeaturesSection />
      <LocationsSection />
      <FaqSection />
      <Footer />
    </div>
  );
}
