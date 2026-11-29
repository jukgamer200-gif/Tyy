"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Search,
  X,
  SlidersHorizontal,
  DollarSign,
  Cpu,
  HardDrive,
  Wifi,
  MapPin,
  Check,
  ArrowRight,
  RotateCcw,
  Server,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  PanelShowcaseSection,
  FeaturesSection,
  LocationsSection,
  FaqSection,
} from "@/components/sections/SharedSections";
import { DEDICATED_CONFIG } from "@/lib/rexacloud-data";
import { useRexa } from "@/components/providers/RexaProvider";
import {
  BrushUnderlineSvg,
  CurrencySelector,
  CountryFlagSvg,
  BlurredFlagBackdrop,
} from "@/components/ui/CurrencySelector";

export default function DedicatedPage() {
  const { convertPrice, openOrderModal } = useRexa();

  const [searchQuery, setSearchQuery] = useState("");
  const [maxPrice, setMaxPrice] = useState(600);
  const [minRamGb, setMinRamGb] = useState(64);
  const [selectedCpus, setSelectedCpus] = useState<string[]>([]);
  const [selectedLocs, setSelectedLocs] = useState<string[]>([]);
  const [tierFilter, setTierFilter] = useState<"all" | "dedicated" | "bare-metal">("all");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const toggleItem = (arr: string[], setArr: (v: string[]) => void, id: string) => {
    setArr(arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]);
  };

  const resetFilters = () => {
    setSearchQuery("");
    setMaxPrice(600);
    setMinRamGb(64);
    setSelectedCpus([]);
    setSelectedLocs([]);
    setTierFilter("all");
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    maxPrice < 600 ||
    minRamGb > 64 ||
    selectedCpus.length > 0 ||
    selectedLocs.length > 0 ||
    tierFilter !== "all";

  const filteredPlans = useMemo(() => {
    return DEDICATED_CONFIG.plans.filter((p) => {
      if (tierFilter !== "all" && p.tier !== tierFilter) return false;
      if (p.priceNum > maxPrice) return false;
      if (p.ramGb < minRamGb) return false;
      if (selectedCpus.length > 0 && !selectedCpus.includes(p.cpuTypeId)) return false;
      if (
        selectedLocs.length > 0 &&
        !p.planLocations.some((l) => selectedLocs.includes(l.id))
      ) {
        return false;
      }
      if (searchQuery.trim() !== "") {
        const q = searchQuery.trim().toLowerCase();
        const text = [
          p.name,
          p.cpuTypeName,
          p.cpu,
          p.cpuDetail,
          p.ram,
          p.storage,
          p.bandwidth,
          ...p.features,
        ]
          .join(" ")
          .toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [searchQuery, maxPrice, minRamGb, selectedCpus, selectedLocs, tierFilter]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0b0f] transition-colors duration-300">
      <Navbar />

      <div className="bg-gray-50 dark:bg-[#0a0b0f] relative pt-32 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="relative z-10 max-w-7xl mx-auto">
          {/* Header (Reference Module 3r1pf_o4marz5.js) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-left mb-8"
          >
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-4">
              <div className="flex-1">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-tl-2xl rounded-br-2xl mb-4 button-primary">
                  <span className="text-sm font-medium">Dedicated &amp; Bare Metal Servers</span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4 orbitron-font">
                  Dedicated Server{" "}
                  <span className="icon-text-primary relative inline-block">
                    Solutions
                    <BrushUnderlineSvg />
                  </span>
                </h1>
                <p className="text-sm sm:text-base text-gray-600 max-w-3xl dark:text-gray-300">
                  Bare metal dedicated servers with enterprise-grade AMD Ryzen 9 9950X, Dual EPYC 9654, and Intel hardware, full IPMI/KVM control, and maximum performance for demanding workloads.
                </p>
              </div>
              <CurrencySelector className="w-full sm:w-64 mt-4 sm:mt-0" />
            </div>
          </motion.div>

          {/* Mobile Filter Toggle */}
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="lg:hidden flex items-center justify-center gap-2 w-full mb-4 px-4 py-3 rounded-2xl border border-secondary bg-white/60 dark:bg-gray-950/40 text-gray-800 dark:text-gray-200 font-medium"
          >
            <SlidersHorizontal className="w-4 h-4 icon-primary" />
            <span>Filters</span>
            {hasActiveFilters && <span className="w-2 h-2 rounded-full button-primary" />}
          </button>

          <div className="flex flex-col lg:flex-row gap-5">
            {/* Sticky Left Filter Sidebar */}
            <aside
              className={`${
                mobileFiltersOpen ? "block" : "hidden"
              } lg:block lg:w-[248px] lg:flex-shrink-0`}
            >
              <div className="lg:sticky lg:top-24 space-y-4">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 icon-primary" />
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white orbitron-font">
                      Filters
                    </h3>
                  </div>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400 hover:icon-text-primary transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset Filters</span>
                    </button>
                  )}
                </div>

                {/* Server Tier Filter */}
                <div className="relative bg-white/20 dark:bg-white/[0.02] backdrop-blur-sm border border-primary rounded-2xl px-3.5 pb-3.5 pt-6">
                  <div className="absolute -top-2.5 left-3 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border border-primary bg-white dark:bg-[#16161b]">
                    <Server className="w-3.5 h-3.5 icon-primary" />
                    <h4 className="text-[10px] font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-300">
                      Architecture
                    </h4>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {(
                      [
                        { id: "all", label: "All" },
                        { id: "dedicated", label: "Dedicated" },
                        { id: "bare-metal", label: "Bare Metal" },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTierFilter(t.id)}
                        className={`py-1.5 px-1.5 rounded-lg text-[11px] font-medium border transition-all cursor-pointer ${
                          tierFilter === t.id
                            ? "button-primary text-button-primary border-transparent"
                            : "border-primary text-gray-600 dark:text-gray-300"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Search */}
                <div className="relative bg-white/20 dark:bg-white/[0.02] backdrop-blur-sm border border-primary rounded-2xl px-3.5 pb-3.5 pt-6">
                  <div className="absolute -top-2.5 left-3 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border border-primary bg-white dark:bg-[#16161b]">
                    <Search className="w-3.5 h-3.5 icon-primary" />
                    <h4 className="text-[10px] font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-300">
                      Search
                    </h4>
                  </div>
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search plans..."
                      className="w-full pr-8 py-2 rounded-xl text-sm hover-gradient border border-secondary text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none"
                      style={{ paddingLeft: "2.1rem" }}
                    />
                  </div>
                </div>

                {/* Max Price Slider */}
                <div className="relative bg-white/20 dark:bg-white/[0.02] backdrop-blur-sm border border-primary rounded-2xl px-3.5 pb-3.5 pt-6">
                  <div className="absolute -top-2.5 left-3 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border border-primary bg-white dark:bg-[#16161b]">
                    <DollarSign className="w-3.5 h-3.5 icon-primary" />
                    <h4 className="text-[10px] font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-300">
                      Max Price ({convertPrice(maxPrice)})
                    </h4>
                  </div>
                  <input
                    type="range"
                    min={99}
                    max={600}
                    step={10}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-full accent-blue-500 cursor-pointer"
                  />
                </div>

                {/* Min RAM Slider */}
                <div className="relative bg-white/20 dark:bg-white/[0.02] backdrop-blur-sm border border-primary rounded-2xl px-3.5 pb-3.5 pt-6">
                  <div className="absolute -top-2.5 left-3 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border border-primary bg-white dark:bg-[#16161b]">
                    <HardDrive className="w-3.5 h-3.5 icon-primary" />
                    <h4 className="text-[10px] font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-300">
                      Min Memory ({minRamGb} GB)
                    </h4>
                  </div>
                  <input
                    type="range"
                    min={64}
                    max={512}
                    step={64}
                    value={minRamGb}
                    onChange={(e) => setMinRamGb(Number(e.target.value))}
                    className="w-full accent-blue-500 cursor-pointer"
                  />
                </div>

                {/* CPU Type */}
                <div className="relative bg-white/20 dark:bg-white/[0.02] backdrop-blur-sm border border-primary rounded-2xl px-3.5 pb-3.5 pt-6">
                  <div className="absolute -top-2.5 left-3 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border border-primary bg-white dark:bg-[#16161b]">
                    <Cpu className="w-3.5 h-3.5 icon-primary" />
                    <h4 className="text-[10px] font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-300">
                      CPU Type
                    </h4>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {DEDICATED_CONFIG.planTypes.map((cpu) => {
                      const active = selectedCpus.includes(cpu.id);
                      return (
                        <button
                          key={cpu.id}
                          type="button"
                          onClick={() => toggleItem(selectedCpus, setSelectedCpus, cpu.id)}
                          className={`inline-flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-full border text-xs font-medium transition-all cursor-pointer ${
                            active
                              ? "hover-gradient border-secondary icon-text-primary"
                              : "border-primary text-gray-700 dark:text-gray-200 hover:border-secondary"
                          }`}
                        >
                          <Image
                            src={cpu.image}
                            alt={cpu.name}
                            width={16}
                            height={16}
                            className="rounded object-contain"
                          />
                          <span>{cpu.displayName}</span>
                          {active && <Check className="w-3 h-3" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Location */}
                <div className="relative bg-white/20 dark:bg-white/[0.02] backdrop-blur-sm border border-primary rounded-2xl px-3.5 pb-3.5 pt-6">
                  <div className="absolute -top-2.5 left-3 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border border-primary bg-white dark:bg-[#16161b]">
                    <MapPin className="w-3.5 h-3.5 icon-primary" />
                    <h4 className="text-[10px] font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-300">
                      Location
                    </h4>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {DEDICATED_CONFIG.locations.map((loc) => {
                      const active = selectedLocs.includes(loc.id);
                      return (
                        <button
                          key={loc.id}
                          type="button"
                          onClick={() => toggleItem(selectedLocs, setSelectedLocs, loc.id)}
                          className={`relative overflow-hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-all cursor-pointer ${
                            active
                              ? "border-secondary text-gray-900 dark:text-white"
                              : "border-primary text-gray-700 dark:text-gray-200 hover:border-secondary"
                          }`}
                        >
                          <BlurredFlagBackdrop code={loc.countryCode} />
                          <span className="relative z-10 flex items-center gap-1.5">
                            <CountryFlagSvg code={loc.countryCode} className="h-3.5 w-5" />
                            <span>{loc.displayName}</span>
                            {active && <Check className="w-3 h-3 icon-primary" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </aside>

            {/* Right 3-Column Card Grid */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Showing{" "}
                  <span className="font-bold icon-text-primary">
                    {filteredPlans.length}
                  </span>{" "}
                  plans
                </h3>
              </div>

              {filteredPlans.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredPlans.map((plan, idx) => (
                    <motion.div
                      key={plan.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: 0.05 * idx }}
                      className="group relative flex flex-col bg-white/20 dark:bg-white/[0.03] backdrop-blur-sm border border-primary rounded-xl hover:border-secondary hover:hover-gradient transition-all duration-300 overflow-hidden"
                    >
                      {plan.badge && (
                        <div className="absolute top-0 right-0 z-20 h-[104px] w-[104px] overflow-hidden pointer-events-none">
                          <span className="absolute top-[20px] right-[-34px] w-[150px] rotate-45 button-primary text-white text-[10px] font-bold uppercase tracking-wider text-center py-1 shadow-md">
                            {plan.badge}
                          </span>
                        </div>
                      )}

                      <div className="p-6 flex flex-col flex-1">
                        <div className="flex items-center gap-4 mb-5 pr-8">
                          <div className="rounded-2xl flex items-center justify-center flex-shrink-0">
                            <Image
                              src={plan.cpuTypeImage}
                              alt={plan.cpuTypeName}
                              width={56}
                              height={56}
                              className="rounded-lg object-contain"
                            />
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-icon-text-primary transition-colors truncate orbitron-font">
                              {plan.name}
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                              {plan.cpuTypeName}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-baseline gap-1 mb-5">
                          <span className="text-3xl font-bold text-gray-900 dark:text-white orbitron-font">
                            {convertPrice(plan.priceNum)}
                          </span>
                          <span className="text-gray-500 dark:text-gray-400 text-sm">
                            {plan.period}
                          </span>
                        </div>

                        {/* 2x2 Hardware Specs */}
                        <div className="grid grid-cols-2 gap-x-4 gap-y-4 mb-6">
                          {[
                            { icon: Cpu, label: plan.cpuDetail, value: plan.cpu },
                            { icon: Server, label: plan.ramDetail, value: plan.ram },
                            { icon: HardDrive, label: plan.storageDetail, value: plan.storage },
                            { icon: Wifi, label: plan.bandwidthDetail, value: plan.bandwidth },
                          ].map((spec) => {
                            const Icon = spec.icon;
                            return (
                              <div key={spec.label} className="flex items-center gap-2.5">
                                <Icon className="w-4 h-4 icon-primary flex-shrink-0" />
                                <div className="min-w-0">
                                  <p className="text-sm font-bold text-gray-900 dark:text-white leading-tight truncate">
                                    {spec.value}
                                  </p>
                                  <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-tight truncate">
                                    {spec.label}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Feature Checkmarks */}
                        <div className="space-y-2 mb-5">
                          {plan.features.map((feat) => (
                            <div key={feat} className="flex items-center gap-2">
                              <Check className="w-4 h-4 icon-primary flex-shrink-0" />
                              <span className="text-xs text-gray-600 dark:text-gray-400">
                                {feat}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Available Locations */}
                        <div className="flex flex-wrap items-center gap-1.5 mb-6 text-xs text-gray-500 dark:text-gray-400">
                          <span>Available in</span>
                          {plan.planLocations.map((loc) => (
                            <span
                              key={loc.id}
                              className="relative overflow-hidden inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-primary font-medium text-gray-700 dark:text-gray-200"
                            >
                              <BlurredFlagBackdrop code={loc.countryCode} />
                              <span className="relative z-10 flex items-center gap-1">
                                <CountryFlagSvg code={loc.countryCode} className="h-3 w-4" />
                                {loc.displayName}
                              </span>
                            </span>
                          ))}
                        </div>

                        <div className="mt-auto">
                          <button
                            type="button"
                            onClick={() =>
                              openOrderModal({
                                planCode: plan.id,
                                planName: plan.name,
                                category: plan.tier,
                                priceNum: plan.priceNum,
                                location: plan.planLocations[0]?.displayName || "USA",
                                cpu: `${plan.cpu} ${plan.cpuTypeName}`,
                                ram: plan.ram,
                                storage: plan.storage,
                                bandwidth: plan.bandwidth,
                              })
                            }
                            className="orbitron-font w-full button-primary text-button-primary px-6 py-3 rounded-2xl font-medium transition-colors duration-300 flex items-center justify-center gap-2 border border-transparent hover:bg-[var(--hover-gradient)] hover:text-[var(--icon-text-primary)] hover:border-[var(--border-secondary)] cursor-pointer text-sm"
                          >
                            <span>Order Now</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 px-4 text-center rounded-2xl border border-primary">
                  <Server className="w-12 h-12 text-gray-400 mb-3" />
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 orbitron-font">
                    No plans match your filters
                  </h3>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-2 px-6 py-2.5 rounded-xl button-primary text-button-primary text-sm font-medium"
                  >
                    Clear filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <FeaturesSection />
      <LocationsSection />
      <PanelShowcaseSection />
      <FaqSection />
      <Footer />
    </div>
  );
}
