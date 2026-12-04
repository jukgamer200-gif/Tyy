"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Search,
  X,
  MapPin,
  Cpu,
  Check,
  ArrowRight,
  ArrowLeft,
  SlidersHorizontal,
  Server,
} from "lucide-react";
import { VPS_CONFIG, VDS_CONFIG, VpsPlanItem } from "@/lib/rexacloud-data";
import { useRexa } from "@/components/providers/RexaProvider";
import {
  BrushUnderlineSvg,
  CurrencySelector,
  CountryFlagSvg,
  BlurredFlagBackdrop,
} from "@/components/ui/CurrencySelector";

function FilterCard({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <div className="relative bg-white/20 dark:bg-white/[0.02] backdrop-blur-sm border border-primary rounded-2xl px-3.5 pb-3.5 pt-6 hover:border-secondary transition-all duration-300">
      <div className="absolute -top-2.5 left-3 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border border-primary bg-white dark:bg-[#16161b] backdrop-blur-xl">
        <Icon className="w-3.5 h-3.5 flex-shrink-0 icon-primary" />
        <h4 className="text-[10px] font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-300">
          {title}
        </h4>
      </div>
      {children}
    </div>
  );
}

function SpecColumn({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail?: string;
}) {
  return (
    <div className="min-w-0 text-left">
      <div className="mb-1">
        <span className="orbitron-font block text-xs xl:text-sm uppercase tracking-wide text-gray-500 dark:text-gray-400">
          {label}
        </span>
      </div>
      <div className="text-sm text-gray-900 dark:text-white leading-tight font-medium">
        {value}
        {detail && <span className="text-gray-500 dark:text-gray-400"> {detail}</span>}
      </div>
    </div>
  );
}

export function VpsConfigurator({ mode = "vps" }: { mode?: "vps" | "vds" }) {
  const config = mode === "vds" ? VDS_CONFIG : VPS_CONFIG;
  const { convertPrice, openOrderModal } = useRexa();

  const [selectedLocId, setSelectedLocId] = useState(config.locations[0].id);
  const [selectedCpuId, setSelectedCpuId] = useState(config.planTypes[0].id);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const activeLocation = config.locations.find((l) => l.id === selectedLocId);
  const availableCpus = useMemo(
    () => activeLocation?.availableCpus || [],
    [activeLocation]
  );
  const activeCpuType = config.planTypes.find((c) => c.id === selectedCpuId);

  const filteredPlans = useMemo(() => {
    const rawPlans: VpsPlanItem[] =
      config.plans[selectedCpuId] || config.plans[config.planTypes[0].id] || [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return rawPlans;
    return rawPlans.filter((p) =>
      [
        p.name,
        p.badge,
        p.cpu,
        p.cpuDetail,
        p.ram,
        p.ramDetail,
        p.storage,
        p.storageDetail,
        p.bandwidth,
        p.price,
        activeCpuType?.displayName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [config, selectedCpuId, searchQuery, activeCpuType]);

  const totalPages = Math.max(1, Math.ceil(filteredPlans.length / 6));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * 6;
  const paginatedPlans = filteredPlans.slice(startIdx, startIdx + 6);

  return (
    <div className="bg-gray-50 dark:bg-[#0a0b0f] relative pt-24 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Exact Hero Background Image & Dual Gradient Overlays (Reference 36rhyp0h-2r5e.js) */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-10"
          style={{ backgroundImage: "url('/vps/vps-hero-2.webp')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-gray-50 via-gray-50/40 to-transparent dark:from-[#0a0b0f] dark:via-[#0a0b0f]/60 dark:to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-50 via-gray-50/80 to-gray-50/40 dark:from-[#0a0b0f] dark:via-[#0a0b0f]/60 dark:to-[#0a0b0f]/60" />
      </div>

      <div className="relative z-10 mt-10 max-w-7xl mx-auto">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-left mb-8"
        >
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-4">
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 px-4 py-1 rounded-tl-2xl rounded-br-2xl mb-4 button-primary">
                <span className="text-sm font-medium">
                  {mode === "vds" ? "Dedicated Core VDS" : "Cloud VPS"}
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4 orbitron-font">
                {mode === "vds" ? "VDS Hosting" : "VPS Hosting"}{" "}
                <span className="icon-text-primary relative inline-block">
                  Solutions
                  <BrushUnderlineSvg />
                </span>
              </h1>
              <p className="text-sm sm:text-base text-gray-600 max-w-3xl dark:text-gray-300">
                {mode === "vds"
                  ? "High-performance Virtual Dedicated Servers with 100% dedicated physical AMD Ryzen 9 9950X & EPYC cores, Gen5 NVMe storage, and 4.0 Tbps Anycast DDoS protection."
                  : "High-performance virtual private servers with full root access, NVMe SSD storage, and 24/7 support. Perfect for developers, gaming networks, and businesses."}
              </p>
            </div>
            <CurrencySelector className="w-full sm:w-64 mt-4 sm:mt-0" />
          </div>
        </motion.div>

        {/* Mobile Filter Drawer Toggle */}
        <button
          type="button"
          onClick={() => setMobileFiltersOpen((v) => !v)}
          className="lg:hidden flex items-center justify-center gap-2 w-full mb-4 px-4 py-3 rounded-2xl border border-secondary bg-white/60 dark:bg-gray-950/40 text-gray-800 dark:text-gray-200 font-medium"
        >
          <SlidersHorizontal className="w-4 h-4 icon-primary" />
          <span>Filters</span>
          {searchQuery.trim() !== "" && (
            <span className="w-2 h-2 rounded-full button-primary" />
          )}
        </button>

        {/* Main 2-Column Layout: Sticky 248px Sidebar + Right Plan Rows */}
        <div className="flex flex-col lg:flex-row gap-5">
          {/* Left Sticky Sidebar */}
          <motion.aside
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className={`${
              mobileFiltersOpen ? "block" : "hidden"
            } lg:block lg:w-[248px] lg:flex-shrink-0`}
          >
            <div className="lg:sticky lg:top-24 space-y-4">
              {/* Search Filter Card */}
              <FilterCard title="Search" icon={Search}>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Search plans..."
                    className="w-full pr-8 py-2 rounded-xl text-sm hover-gradient border border-secondary text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:border-[var(--button-primary)] transition-all duration-300"
                    style={{ paddingLeft: "2.1rem" }}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setCurrentPage(1);
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                      aria-label="Clear search"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </FilterCard>

              {/* Step 1: Location Card */}
              <FilterCard title="1. Location" icon={MapPin}>
                <div className="flex flex-wrap gap-1.5">
                  {config.locations.map((loc) => {
                    const enabled = loc.availableCpus.length > 0;
                    const active = selectedLocId === loc.id;
                    return (
                      <button
                        key={loc.id}
                        type="button"
                        disabled={!enabled}
                        onClick={() => {
                          setSelectedLocId(loc.id);
                          if (
                            !loc.availableCpus.includes(selectedCpuId) &&
                            loc.availableCpus.length > 0
                          ) {
                            setSelectedCpuId(loc.availableCpus[0]);
                            setCurrentPage(1);
                          }
                        }}
                        className={`relative overflow-hidden inline-flex items-center gap-1.5 pl-3 pr-3 py-2 rounded-full border text-xs font-medium transition-all duration-200 cursor-pointer ${
                          active
                            ? "border-secondary text-gray-900 dark:text-white shadow-sm"
                            : enabled
                              ? "border-primary text-gray-700 dark:text-gray-200 hover:border-secondary"
                              : "border-primary text-gray-400 dark:text-gray-500 opacity-50 cursor-not-allowed"
                        }`}
                      >
                        <BlurredFlagBackdrop code={loc.countryCode} />
                        <span className="relative z-10 flex items-center gap-1.5">
                          <CountryFlagSvg
                            code={loc.countryCode}
                            className="h-3.5 w-5 rounded-sm flex-shrink-0"
                          />
                          <span>{loc.displayName}</span>
                          {active && <Check className="w-3.5 h-3.5 icon-primary" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </FilterCard>

              {/* Step 2: CPU Type Card */}
              <FilterCard title="2. CPU Type" icon={Cpu}>
                <div className="flex flex-wrap gap-1.5">
                  {config.planTypes.map((cpu) => {
                    const enabled = availableCpus.includes(cpu.id);
                    const active = selectedCpuId === cpu.id;
                    return (
                      <button
                        key={cpu.id}
                        type="button"
                        disabled={!enabled}
                        onClick={() => {
                          setSelectedCpuId(cpu.id);
                          setCurrentPage(1);
                          const currentLoc = config.locations.find(
                            (l) => l.id === selectedLocId
                          );
                          if (currentLoc && !currentLoc.availableCpus.includes(cpu.id)) {
                            const fallbackLoc = config.locations.find((l) =>
                              l.availableCpus.includes(cpu.id)
                            );
                            if (fallbackLoc) setSelectedLocId(fallbackLoc.id);
                          }
                        }}
                        className={`inline-flex items-center gap-1.5 pl-1.5 pr-2.5 py-1.5 rounded-full border text-xs font-medium transition-all duration-200 cursor-pointer ${
                          active
                            ? "hover-gradient border-secondary icon-text-primary shadow-sm"
                            : enabled
                              ? "border-primary text-gray-700 dark:text-gray-200 hover:border-secondary hover:hover-gradient"
                              : "border-primary text-gray-400 dark:text-gray-500 opacity-50 cursor-not-allowed"
                        }`}
                      >
                        <Image
                          src={cpu.image}
                          alt={cpu.name}
                          width={18}
                          height={18}
                          className="rounded object-contain"
                        />
                        <span>{cpu.displayName}</span>
                        {active && <Check className="w-3.5 h-3.5" />}
                      </button>
                    );
                  })}
                </div>
              </FilterCard>
            </div>
          </motion.aside>

          {/* Right Column: Step 3 Choose Plan */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                3. Choose Plan
              </h3>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                Showing{" "}
                <span className="font-bold icon-text-primary">
                  {filteredPlans.length}
                </span>{" "}
                plans
              </span>
            </div>

            {filteredPlans.length > 0 ? (
              <div className="space-y-3">
                {paginatedPlans.map((plan, idx) => (
                  <motion.div
                    key={`${selectedCpuId}-${plan.id}`}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.05 * idx }}
                    className={`group relative bg-white/20 dark:bg-white/[0.03] backdrop-blur-sm border rounded-2xl transition-all duration-300 overflow-hidden ${
                      plan.recommended
                        ? "border-secondary hover-gradient"
                        : "border-primary hover:border-secondary hover:hover-gradient"
                    }`}
                  >
                    {/* Diagonal 45-deg Recommended Ribbon (Reference 36rhyp0h-2r5e.js) */}
                    {plan.recommended && (
                      <div className="absolute top-0 right-0 z-20 h-[72px] w-[72px] overflow-hidden pointer-events-none">
                        <span className="absolute top-[10px] right-[-30px] w-[110px] rotate-45 button-primary text-white text-[9px] font-bold uppercase text-center py-[2px] shadow-md">
                          Recommended
                        </span>
                      </div>
                    )}

                    <div className="flex flex-col xl:flex-row xl:items-center gap-4 xl:gap-6 px-4 py-4 xl:pr-4 xl:py-3">
                      {/* Left Identity Cell */}
                      <div className="flex items-center gap-3.5 xl:w-44 xl:flex-shrink-0 min-w-0">
                        <div className="rounded-xl flex items-center justify-center flex-shrink-0">
                          <Image
                            src={plan.image}
                            alt={plan.name}
                            width={50}
                            height={50}
                            className="object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-gray-900 dark:text-white truncate group-hover:text-icon-text-primary transition-colors">
                              {plan.name}
                            </h4>
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                            {activeCpuType?.displayName}
                          </p>
                          {activeLocation && (
                            <span className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                              <CountryFlagSvg
                                code={activeLocation.countryCode}
                                className="h-3 w-4 rounded-sm flex-shrink-0"
                              />
                              <span className="truncate">{activeLocation.displayName}</span>
                            </span>
                          )}
                        </div>

                        {/* Mobile/Tablet Price Preview */}
                        <div
                          className={`ml-auto text-right xl:hidden ${
                            plan.recommended ? "mr-9" : ""
                          }`}
                        >
                          <p className="text-lg font-bold text-gray-900 dark:text-white whitespace-nowrap leading-tight">
                            {convertPrice(plan.priceNum)}
                          </p>
                          <p className="text-[10px] text-gray-500 dark:text-gray-400 leading-tight">
                            {plan.period}
                          </p>
                        </div>
                      </div>

                      <div className="hidden xl:block self-stretch w-px bg-[var(--border-primary)]" />

                      {/* 4-Column Hardware Specifications Grid */}
                      <div className="flex-1 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-primary pt-4 xl:border-t-0 xl:pt-0 xl:grid-cols-[1fr_1.2fr_1.2fr_0.8fr] xl:gap-6">
                        <div className="relative xl:after:absolute xl:after:right-[-12px] xl:after:top-[-12px] xl:after:h-[calc(100%+24px)] xl:after:w-px xl:after:bg-[var(--border-primary)]">
                          <SpecColumn
                            label="MEMORY"
                            value={plan.ram}
                            detail={plan.ramDetail}
                          />
                        </div>
                        <div className="relative xl:after:absolute xl:after:right-[-12px] xl:after:top-[-12px] xl:after:h-[calc(100%+24px)] xl:after:w-px xl:after:bg-[var(--border-primary)]">
                          <SpecColumn
                            label="STORAGE"
                            value={plan.storage}
                            detail={plan.storageDetail}
                          />
                        </div>
                        <div className="relative xl:after:absolute xl:after:right-[-12px] xl:after:top-[-12px] xl:after:h-[calc(100%+24px)] xl:after:w-px xl:after:bg-[var(--border-primary)]">
                          <SpecColumn
                            label="BANDWIDTH"
                            value={plan.bandwidth || "—"}
                          />
                        </div>
                        <div className="relative xl:after:absolute xl:after:right-[-12px] xl:after:top-[-12px] xl:after:h-[calc(100%+24px)] xl:after:w-px xl:after:bg-[var(--border-primary)]">
                          <SpecColumn label="CPU" value={plan.cpu} />
                        </div>
                      </div>

                      {/* Right Price + Order Now CTA */}
                      <div
                        className={`flex items-center gap-3 xl:gap-4 xl:flex-shrink-0 border-t border-primary pt-4 xl:border-t-0 xl:pt-0 ${
                          plan.recommended ? "xl:pr-8" : ""
                        }`}
                      >
                        <div className="hidden xl:block text-right xl:min-w-[84px]">
                          <p className="text-xl font-bold text-gray-900 dark:text-white whitespace-nowrap leading-tight">
                            {convertPrice(plan.priceNum)}
                          </p>
                          <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-tight">
                            {plan.period}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            openOrderModal({
                              planCode: plan.id,
                              planName: `${plan.name} (${activeCpuType?.displayName || "Ryzen"})`,
                              category: mode,
                              priceNum: plan.priceNum,
                              location: activeLocation?.name || "Germany",
                              cpu: `${plan.cpu} ${activeCpuType?.displayName || ""}`,
                              ram: `${plan.ram} ${plan.ramDetail}`,
                              storage: `${plan.storage} ${plan.storageDetail}`,
                              bandwidth: plan.bandwidth,
                            })
                          }
                          className="orbitron-font button-primary text-button-primary flex items-center justify-center gap-2 rounded-xl px-5 h-11 flex-1 xl:flex-none text-sm font-medium transition-colors duration-300 border border-transparent hover:bg-[var(--hover-gradient)] hover:text-[var(--icon-text-primary)] hover:border-[var(--border-secondary)] cursor-pointer"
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
              /* Empty Filter Result State */
              <div className="flex flex-col items-center justify-center py-16 px-4 rounded-2xl border border-primary bg-white/20 dark:bg-white/[0.02] backdrop-blur-sm text-center">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center">
                  <Server className="w-12 h-12 text-gray-400 dark:text-gray-500" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2 orbitron-font">
                  No plans match your filters
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md text-sm">
                  Try adjusting or resetting your filters to see more options.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl button-primary text-button-primary font-medium"
                >
                  <X className="w-4 h-4" />
                  <span>Clear filters</span>
                </button>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-6">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                  className="flex items-center justify-center w-10 h-10 rounded-xl border border-primary bg-white/30 dark:bg-white/[0.03] text-gray-700 dark:text-gray-200 disabled:opacity-40"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`w-10 h-10 rounded-xl font-semibold text-sm transition-all ${
                      safePage === page
                        ? "button-primary text-button-primary shadow-sm"
                        : "border border-primary bg-white/30 dark:bg-white/[0.03] text-gray-700 dark:text-gray-200"
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage === totalPages}
                  className="flex items-center justify-center w-10 h-10 rounded-xl border border-primary bg-white/30 dark:bg-white/[0.03] text-gray-700 dark:text-gray-200 disabled:opacity-40"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
